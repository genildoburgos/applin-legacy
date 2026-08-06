'use client';

import { AssistantConversation } from '@/components/assistant/AssistantConversation';

interface MiniChatPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MiniChatPopup({ isOpen, onClose }: MiniChatPopupProps) {
  if (!isOpen) return null;

  return (
    <AssistantConversation
      mode="popup"
      onClose={onClose}
      maxContextQuestions={1}
    />
  );
}
