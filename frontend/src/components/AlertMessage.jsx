import React from 'react';
import { Alert, Collapse, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

/**
 * AlertMessage - a simple dismissible alert component.
 * Props:
 *   message: string - the alert text.
 *   severity: 'error' | 'warning' | 'info' | 'success' (default: 'error')
 *   onClose: function - callback when the close button is clicked.
 */
export default function AlertMessage({ message, severity = 'error', onClose }) {
  const [open, setOpen] = React.useState(true);

  const handleClose = () => {
    setOpen(false);
    if (onClose) onClose();
  };

  return (
    <Collapse in={open} sx={{ mb: 2 }}>
      <Alert
        severity={severity}
        action={
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={handleClose}
          >
            <CloseIcon fontSize="inherit" />
          </IconButton>
        }
        sx={{ width: '100%' }}
      >
        {message}
      </Alert>
    </Collapse>
  );
}
