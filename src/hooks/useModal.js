import { useState } from 'react';

export const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: '',
    message: '',
    type: 'info',
    onConfirm: null,
    confirmText: 'OK',
    cancelText: 'Cancel',
    showCancel: false
  });

  const showModal = ({
    title = 'Notification',
    message = '',
    type = 'info',
    onConfirm = null,
    confirmText = 'OK',
    cancelText = 'Cancel',
    showCancel = false
  }) => {
    setModalConfig({
      title,
      message,
      type,
      onConfirm,
      confirmText,
      cancelText,
      showCancel
    });
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    // Reset config after a small delay to prevent flash
    setTimeout(() => {
      setModalConfig({
        title: '',
        message: '',
        type: 'info',
        onConfirm: null,
        confirmText: 'OK',
        cancelText: 'Cancel',
        showCancel: false
      });
    }, 150);
  };

  // Convenience methods for different modal types
  const showSuccess = (title, message, onConfirm) => {
    showModal({ title, message, type: 'success', onConfirm });
  };

  const showError = (title, message, onConfirm) => {
    showModal({ title, message, type: 'error', onConfirm });
  };

  const showWarning = (title, message, onConfirm) => {
    showModal({ title, message, type: 'warning', onConfirm });
  };

  const showConfirm = (title, message, onConfirm) => {
    showModal({ 
      title, 
      message, 
      type: 'confirm', 
      onConfirm, 
      confirmText: 'Confirm',
      showCancel: true 
    });
  };

  return {
    isOpen,
    modalConfig,
    showModal,
    closeModal,
    showSuccess,
    showError,
    showWarning,
    showConfirm
  };
};