const express = require('express');
const router = express.Router();
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { storage } = require('../firebase');

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
});

router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const bucket = storage.bucket();
        const blob = bucket.file(`products/${uuidv4()}_${req.file.originalname}`);
        const blobStream = blob.createWriteStream({
            metadata: {
                contentType: req.file.mimetype,
            },
            resumable: false,
        });

        blobStream.on('error', (err) => {
            console.error('Blob upload error:', err);
            res.status(500).json({ error: err.message });
        });

        blobStream.on('finish', async () => {
            try {
                // Make the blob public for easy access
                await blob.makePublic();
                
                // Construct the public URL
                const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
                
                console.log('File uploaded successfully:', publicUrl);
                res.json({
                    message: "Upload successful",
                    url: publicUrl
                });
            } catch (error) {
                console.error('Error making file public:', error);
                // Return a signed URL as fallback if makePublic fails (due to permissions)
                // However, for this project, let's assume direct access is desired.
                res.status(500).json({ 
                    error: 'Upload succeeded but failed to set public permissions. ' + error.message,
                    context: 'makePublic'
                });
            }
        });

        blobStream.end(req.file.buffer);
    } catch (error) {
        console.error('Upload handler error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
