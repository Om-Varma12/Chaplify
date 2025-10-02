document.addEventListener('DOMContentLoaded', function () {
    const pdfInput = document.getElementById('pdfInput');
    const selectedFileName = document.getElementById('selectedFileName');
    const uploadLabel = document.getElementById('uploadLabel');
    const uploadButton = document.getElementById('uploadButton');
    const uploadText = uploadLabel.querySelector('.upload-text');
    const question = document.getElementById('chatInput');

    // Handle file selection
    pdfInput.addEventListener('change', function (event) {
        console.log('File input changed'); // Debug log

        if (pdfInput.files && pdfInput.files.length > 0) {
            const file = pdfInput.files[0];
            console.log('Selected file:', file.name); // Debug log

            // Update the display
            selectedFileName.textContent = `Selected: ${file.name}`;
            selectedFileName.classList.add('show');

            // Update upload label appearance
            uploadLabel.classList.add('file-selected');
            uploadText.textContent = 'File Selected - Click to Change';

            // Enable upload button
            uploadButton.disabled = false;
            uploadButton.style.opacity = '1';
        } else {
            console.log('No file selected'); // Debug log

            // Reset the display
            selectedFileName.textContent = '';
            selectedFileName.classList.remove('show');

            // Reset upload label appearance
            uploadLabel.classList.remove('file-selected');
            uploadText.textContent = 'Drag & Drop your PDF or Click to Browse';

            // Disable upload button
            uploadButton.disabled = true;
            uploadButton.style.opacity = '0.6';
        }
    });

    // Handle drag and drop
    uploadLabel.addEventListener('dragover', function (event) {
        event.preventDefault();
        uploadLabel.style.borderColor = 'var(--accent-color)';
        uploadLabel.style.background = 'var(--bg-secondary)';
    });

    uploadLabel.addEventListener('dragleave', function (event) {
        event.preventDefault();
        if (!uploadLabel.classList.contains('file-selected')) {
            uploadLabel.style.borderColor = 'var(--card-border)';
            uploadLabel.style.background = 'var(--card-bg)';
        }
    });

    uploadLabel.addEventListener('drop', function (event) {
        event.preventDefault();
        const files = event.dataTransfer.files;

        if (files.length > 0 && files[0].type === 'application/pdf') {
            pdfInput.files = files;
            // Trigger the change event manually
            pdfInput.dispatchEvent(new Event('change'));
        }
    });

    // Handle form submission
    document.getElementById('pdfUploadForm').addEventListener('submit', async function (event) {
        event.preventDefault();

        const pdfInput = document.getElementById('pdfInput');
        const uploadStatus = document.getElementById('uploadStatus');

        if (!pdfInput.files || pdfInput.files.length === 0) {
            uploadStatus.textContent = 'Please select a PDF file first.';
            uploadStatus.style.color = '#ef4444'; // red
            return;
        }

        const pdfFile = pdfInput.files[0];

        // Check file size (limit: 5 MB)
        const maxSizeMB = 2;
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        if (pdfFile.size > maxSizeBytes) {
            uploadStatus.textContent = `PDF too large! Max allowed size is ${maxSizeMB} MB.`;
            uploadStatus.style.color = '#ef4444';
            return;
        }

        // Check number of pages using PDF.js
        const fileReader = new FileReader();
        fileReader.onload = async function () {
            const typedArray = new Uint8Array(this.result);

            try {
                const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
                const numPages = pdf.numPages;

                console.log("PDF has", numPages, "pages");

                // Optional: limit number of pages
                const maxPages = 50;
                if (numPages > maxPages) {
                    uploadStatus.textContent = `PDF too long! Max allowed pages: ${maxPages}.`;
                    uploadStatus.style.color = '#ef4444';
                    return;
                }

                // If everything okay, upload
                const formData = new FormData();
                formData.append('pdf_file', pdfFile);

                uploadStatus.textContent = 'Uploading PDF...';
                uploadStatus.style.color = 'var(--accent-color)';

                fetch('/upload-pdf', {
                    method: 'POST',
                    body: formData
                })
                    .then(response => response.text())
                    .then(data => {
                        uploadStatus.textContent = data;
                        uploadStatus.style.color = '#10b981';
                    })
                    .catch(error => {
                        uploadStatus.textContent = 'Error uploading PDF.';
                        uploadStatus.style.color = '#ef4444';
                        console.error('Upload failed:', error);
                    });

            } catch (err) {
                uploadStatus.textContent = 'Failed to read PDF.';
                uploadStatus.style.color = '#ef4444';
                console.error(err);
            }
        };

        fileReader.readAsArrayBuffer(pdfFile);
    });

    document.getElementById('chatForm').addEventListener('submit', function (e) {
        e.preventDefault();

        q = question.value;
        const chatMessages = document.getElementById('chatMessages');

        fetch('/ask-q', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: q })
        })
            .then(response => response.json())
            .then(data => {
                const answer = data.answer;
                chatMessages.innerHTML += `
                <div class="chat-user" style="margin-bottom: 5px"><strong>Question: </strong> ${q}</div>
                <div class="chat-bot"><strong>Answer: </strong> ${answer}</div><br>
            `;
                document.getElementById('chatInput').value = '';
            })
            .catch(error => {
                chatMessages.innerHTML += `<div class="chat-error">Error: ${error}</div>`;
                console.error('Fetch error:', error);
            });
    });

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Scroll reveal animations
    function revealOnScroll() {
        const reveals = document.querySelectorAll('.reveal, .slide-in-left-on-scroll, .slide-in-right-on-scroll');
        const triggerPoint = window.innerHeight * 0.9;

        reveals.forEach(el => {
            const top = el.getBoundingClientRect().top;
            if (top < triggerPoint) {
                el.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', revealOnScroll);
    window.addEventListener('load', revealOnScroll);

});
document.addEventListener('keydown', (event) => {
    const ignoredKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Shift', 'Control', 'Alt', 'Meta', 'Escape', 'Tab'];

    if (ignoredKeys.includes(event.key)) return;

    const question = document.getElementById('chatInput');
    question.focus();
});
