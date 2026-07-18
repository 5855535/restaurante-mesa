export const toastStyles = {
  add: {
    style: {
      background: '#f9d423',
      color: '#000',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      fontStyle: 'italic',
      fontSize: '12px',
      borderRadius: '16px',
      padding: '12px 20px',
      boxShadow: '0 10px 25px rgba(249, 212, 35, 0.3)'
    }
  },
  success: {
    style: {
      background: '#10b981',
      color: '#fff',
      fontWeight: 'bold',
      fontSize: '13px',
      borderRadius: '16px',
      padding: '12px 20px'
    }
  },
  error: {
    style: {
      background: '#ef4444',
      color: '#fff',
      fontWeight: 'bold',
      fontSize: '13px',
      borderRadius: '16px',
      padding: '12px 20px'
    }
  },
  info: {
    style: {
      background: '#3b82f6',
      color: '#fff',
      fontWeight: 'bold',
      fontSize: '13px',
      borderRadius: '16px',
      padding: '12px 20px'
    }
  }
} as const;
