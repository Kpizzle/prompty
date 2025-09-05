import React, { useState, useEffect } from 'react';

interface Prompt {
  name: string;
  content: string;
}

function App() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);

  useEffect(() => {
    chrome.storage.local.get('prompts', (data) => {
      if (data.prompts) setPrompts(data.prompts);
    });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const newPrompt = { name: file.name, content: text };

    const updated = [...prompts, newPrompt];
    setPrompts(updated);

    chrome.storage.local.set({ prompts: updated });
  };

  const sendPrompt = (prompt: string) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            type: 'PASTE_PROMPT',
            prompt,
          },
          (response) => {
            if (chrome.runtime.lastError) {
              console.error(
                'Error sending message:',
                chrome.runtime.lastError.message
              );
              alert(
                'Error: Make sure you are on chat.openai.com and the page is fully loaded.'
              );
            } else if (response?.success) {
              console.log('Prompt sent successfully');
              // Close the popup after successful paste
              window.close();
            } else {
              console.error('Failed to paste prompt:', response?.message);
              alert(
                'Failed to paste prompt. Make sure the ChatGPT page is active.'
              );
            }
          }
        );
      } else {
        alert(
          'No active tab found. Please make sure you are on chat.openai.com'
        );
      }
    });
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header */}
      <div className='bg-white shadow-sm'>
        <div className='px-6 py-4'>
          <h1 className='text-lg font-semibold text-gray-900 text-center'>
            Prompty
          </h1>
        </div>
      </div>

      <div className='p-4'>
        {/* File Upload */}
        <div className='mb-6'>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Upload Prompt File
          </label>
          <input
            type='file'
            accept='.txt'
            onChange={handleFileUpload}
            className='block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
        </div>

        {/* Prompts List */}
        <div className='space-y-3'>
          {prompts.length === 0 ? (
            <div className='text-center py-8 text-gray-500'>
              <p className='text-sm'>No prompts saved yet</p>
              <p className='text-xs'>Upload a .txt file to get started</p>
            </div>
          ) : (
            prompts.map((p, idx) => (
              <div
                key={idx}
                className='bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow'>
                <button
                  onClick={() => sendPrompt(p.content)}
                  className='w-full text-left p-4 hover:bg-gray-50 rounded-lg transition-colors'>
                  <h3 className='font-medium text-gray-900 mb-1'>
                    {p.name.replace('.txt', '')}
                  </h3>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
