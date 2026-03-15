// Real backend Documents API - calls Spring Boot at localhost:8081
import api from './axiosConfig';

const BACKEND_BASE = 'http://localhost:8081';

/**
 * Upload a file for a given claim.
 * POST /api/claims/{claimId}/documents   (multipart/form-data)
 */
export const uploadDocument = async (claimId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`/claims/${claimId}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

/**
 * Get all documents for a given claim.
 * GET /api/claims/{claimId}/documents
 */
export const getDocuments = async (claimId) => {
    const response = await api.get(`/claims/${claimId}/documents`);
    return Array.isArray(response.data) ? response.data : [];
};

/**
 * Build the URL to directly download/preview a document stored on the backend.
 * GET /api/documents/{fileName}
 * Note: Direct href use may cause 403s if JWT is needed. Prefer downloadDocumentSecurely
 */
export const getDocumentUrl = (fileName) => {
    if (!fileName) return null;
    return `${BACKEND_BASE}/api/documents/${encodeURIComponent(fileName)}`;
};

/**
 * Securely download a document using Axios (which attaches the JWT token),
 * circumventing 403/Whitelabel errors.
 */
export const downloadDocumentSecurely = async (fileName, originalName) => {
    try {
        const response = await api.get(`/documents/${encodeURIComponent(fileName)}`, {
            responseType: 'blob'
        });
        const blobUrl = URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = blobUrl;
        
        // Open in new tab if it's an image/pdf to preview, otherwise download
        if (response.data.type.startsWith('image/') || response.data.type === 'application/pdf') {
            window.open(blobUrl, '_blank');
        } else {
            link.download = originalName || fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        
        // Cleanup after a delay
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch (error) {
        console.error("Error downloading document:", error);
        alert("Failed to access document. Please check your permissions.");
    }
};

export default {
    uploadDocument,
    getDocuments,
    getDocumentUrl,
    downloadDocumentSecurely,
};
