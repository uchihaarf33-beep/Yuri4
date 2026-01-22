
import React from 'react';
import { Message } from '../types';
import { USER_NAME } from '../constants';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3 shadow-sm transition-all duration-300 ${
        isUser 
          ? 'bg-rose-500 text-white rounded-tr-none' 
          : 'bg-white text-gray-800 border border-rose-100 rounded-tl-none'
      }`}>
        {!isUser && (
          <div className="text-[10px] font-bold text-rose-300 uppercase tracking-wider mb-1">
            YURI
          </div>
        )}
        {isUser && (
          <div className="text-[10px] font-bold text-rose-200 uppercase tracking-wider mb-1 text-right">
            {USER_NAME}
          </div>
        )}
        <p className={`text-sm md:text-base leading-relaxed whitespace-pre-wrap ${!isUser ? 'serif-font' : ''}`}>
          {message.content}
        </p>
        <div className={`text-[9px] mt-1 opacity-60 ${isUser ? 'text-right' : 'text-left'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
