import { Box, TextField, Typography, IconButton } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import CommonModal from "./modal/CommonModal";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";

interface DeleteConfirmModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemToDelete: string;
    itemName: string;
    loading?: boolean;
    confirmText?: string;
    description?: string;
    confirmButtonText?: string;
    title?: string;
}

const DeleteConfirmModal = ({
    open,
    onClose,
    onConfirm,
    itemToDelete,
    itemName,
    loading = false,
    confirmText = "This request will be sent to CCS for admin approval. The device will remain active until the request is accepted.",
    description = "Please type",
    confirmButtonText = "Delete",
    title = "Request Deregistration"
}: DeleteConfirmModalProps) => {
    const [inputValue, setInputValue] = useState("");
    const [isValid, setIsValid] = useState(false);

    useEffect(() => {
        setIsValid(inputValue === itemToDelete);
    }, [inputValue, itemToDelete]);

    const handleClose = () => {
        setInputValue("");
        onClose();
    };

    return (
        <CommonModal
            open={open}
            handleClose={handleClose}
            handleSave={onConfirm}
            btntitle={confirmButtonText}
            disabledSave={!isValid}
            apiLoading={loading}
            sx={{
                '& .MuiDialog-paper': {
                    position: 'relative',
                    width: '100%',
                    maxWidth: '600px',
                    m: 0,
                    borderRadius: '16px',
                },
            }}
        >
            {/* Header Section */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    px: 3,
                    pt: 2,
                    pb: 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider'
                }}
            >
                <Typography
                    variant="h6"
                    component="h2"
                    sx={{
                        fontWeight: '600',
                        fontFamily: 'Inter',
                        fontSize: '1.125rem',
                        color: 'text.primary'
                    }}
                >
                    {title}
                </Typography>
                <IconButton
                    onClick={handleClose}
                    size="small"
                    sx={{
                        color: 'text.secondary',
                        '&:hover': {
                            backgroundColor: 'action.hover'
                        }
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>

            {/* Content Section */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 3, pt: 2 }}>
                <Typography variant="body1" color="text.secondary">
                    {confirmText}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 1 }}>
                    {description} <strong>"{itemToDelete}"</strong> for confirmation
                </Typography>
                <TextField
                    fullWidth
                    value={inputValue}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
                    placeholder={`Enter ${itemName}`}
                    autoFocus
                    variant="outlined"
                    size="small"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '8px'
                        }
                    }}
                />
            </Box>
        </CommonModal>
    );
};

export default DeleteConfirmModal;