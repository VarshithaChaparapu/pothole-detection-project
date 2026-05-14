document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // Elements
    const fileInput = document.getElementById('file-upload');
    const uploadText = document.getElementById('upload-text');
    const fileTypeText = document.getElementById('file-type-text');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const videoPreview = document.getElementById('video-preview');
    const analyzeButton = document.getElementById('analyze-button');
    const analysisResults = document.getElementById('analysis-results');
    const resultsContainer = document.getElementById('results-container');
    const tabButtons = document.querySelectorAll('.tab-button');
    const uploadZone = document.querySelector('.upload-zone');

    // Section elements
    const uploadSection = document.getElementById('upload-section');
    const cameraSection = document.getElementById('camera-section');
    const videoSection = document.getElementById('video-section');
    const cameraPreview = document.getElementById('camera-preview');
    const videoStream = document.getElementById('video-stream');
    const capturePhotoBtn = document.getElementById('capture-photo');
    const startRecordingBtn = document.getElementById('start-recording');
    const stopRecordingBtn = document.getElementById('stop-recording');

    let activeTab = 'upload';
    let selectedFile = null;
    let mediaStream = null;
    let mediaRecorder = null;
    let recordedChunks = [];

    // Set initial active tab data attributes
    uploadZone.setAttribute('data-active-tab', activeTab);
    analyzeButton.setAttribute('data-active-tab', activeTab);

    // Tab handling
    tabButtons.forEach(button => {
        button.addEventListener('click', async () => {
            const tab = button.dataset.tab;
            activeTab = tab;
            
            // Update active tab styling
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update data attributes for color theming
            uploadZone.setAttribute('data-active-tab', activeTab);
            analyzeButton.setAttribute('data-active-tab', activeTab);

            // Show/hide sections
            uploadSection.classList.toggle('hidden', activeTab !== 'upload');
            cameraSection.classList.toggle('hidden', activeTab !== 'camera');
            videoSection.classList.toggle('hidden', activeTab !== 'video');

            // Handle media streams
            if (mediaStream) {
                mediaStream.getTracks().forEach(track => track.stop());
                mediaStream = null;
            }

            if (activeTab === 'camera' || activeTab === 'video') {
                try {
                    mediaStream = await navigator.mediaDevices.getUserMedia({
                        video: true,
                        audio: activeTab === 'video'
                    });

                    if (activeTab === 'camera') {
                        cameraPreview.srcObject = mediaStream;
                    } else {
                        videoStream.srcObject = mediaStream;
                    }
                } catch (err) {
                    console.error('Error accessing media devices:', err);
                    alert('Unable to access camera/microphone. Please check permissions.');
                }
            }

            // Update file input accept attribute
            fileInput.accept = tab === 'video' ? 'video/*' : 'image/*';
            
            // Update helper text
            fileTypeText.textContent = tab === 'video' 
                ? 'MP4, MOV up to 100MB'
                : 'PNG, JPG up to 10MB';

            // Clear preview and file
            clearPreview();
        });
    });

    // Photo capture handling
    capturePhotoBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = cameraPreview.videoWidth;
        canvas.height = cameraPreview.videoHeight;
        canvas.getContext('2d').drawImage(cameraPreview, 0, 0);
        
        canvas.toBlob(blob => {
            selectedFile = new File([blob], 'captured-photo.jpg', { type: 'image/jpeg' });
            imagePreview.src = URL.createObjectURL(blob);
            previewContainer.classList.remove('hidden');
            imagePreview.classList.remove('hidden');
            videoPreview.classList.add('hidden');
            analyzeButton.disabled = false;
            analyzeButton.classList.remove('bg-gray-400');
        }, 'image/jpeg');
    });

    // Video recording handling
    startRecordingBtn.addEventListener('click', () => {
        recordedChunks = [];
        mediaRecorder = new MediaRecorder(mediaStream);
        
        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                recordedChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            selectedFile = new File([blob], 'recorded-video.webm', { type: 'video/webm' });
            videoPreview.src = URL.createObjectURL(blob);
            previewContainer.classList.remove('hidden');
            videoPreview.classList.remove('hidden');
            imagePreview.classList.add('hidden');
            analyzeButton.disabled = false;
            analyzeButton.classList.remove('bg-gray-400');
        };

        mediaRecorder.start();
        startRecordingBtn.classList.add('hidden');
        stopRecordingBtn.classList.remove('hidden');
    });

    stopRecordingBtn.addEventListener('click', () => {
        mediaRecorder.stop();
        startRecordingBtn.classList.remove('hidden');
        stopRecordingBtn.classList.add('hidden');
    });

    // File handling
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop handling
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderStyle = 'solid';
    });

    uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadZone.style.borderStyle = 'dashed';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderStyle = 'dashed';
        
        const file = e.dataTransfer.files[0];
        if (file) {
            const fileType = file.type;
            if (activeTab === 'video' && fileType.startsWith('video/') ||
                activeTab !== 'video' && fileType.startsWith('image/')) {
                handleFile(file);
            } else {
                alert('Please upload a valid file type');
            }
        }
    });

    // Analyze button handling
    analyzeButton.addEventListener('click', handleAnalysis);

    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            handleFile(file);
        }
    }

    function handleFile(file) {
        selectedFile = file;
        const url = URL.createObjectURL(file);
        
        previewContainer.classList.remove('hidden');
        
        if (file.type.startsWith('video/')) {
            videoPreview.src = url;
            videoPreview.classList.remove('hidden');
            imagePreview.classList.add('hidden');
        } else {
            imagePreview.src = url;
            imagePreview.classList.remove('hidden');
            videoPreview.classList.add('hidden');
        }
        
        analyzeButton.disabled = false;
        analyzeButton.classList.remove('bg-gray-400');
    }

    function clearPreview() {
        selectedFile = null;
        previewContainer.classList.add('hidden');
        imagePreview.classList.add('hidden');
        videoPreview.classList.add('hidden');
        imagePreview.src = '';
        videoPreview.src = '';
        analyzeButton.disabled = true;
        analyzeButton.classList.add('bg-gray-400');
        analysisResults.classList.add('hidden');
    }

    async function handleAnalysis() {
        if (!selectedFile) return;

        // Show loading state
        analyzeButton.disabled = true;
        analyzeButton.innerHTML = `
            <i data-lucide="loader" class="spinner w-5 h-5"></i>
            Analyzing...
        `;
        lucide.createIcons();

        // Simulate analysis delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock analysis results
        const mockResults = [
            {
                type: 'hazard',
                severity: 'high',
                description: 'Potential road hazard detected',
                timestamp: new Date().toLocaleTimeString(),
                location: 'GPS: 37.7749° N, 122.4194° W'
            },
            {
                type: 'traffic',
                severity: 'medium',
                description: 'Heavy traffic conditions ahead',
                timestamp: new Date().toLocaleTimeString(),
                location: 'GPS: 37.7749° N, 122.4194° W'
            },
            {
                type: 'road_condition',
                severity: 'low',
                description: 'Minor road surface irregularities',
                timestamp: new Date().toLocaleTimeString(),
                location: 'GPS: 37.7749° N, 122.4194° W'
            }
        ];

        // Display results
        displayResults(mockResults);

        // Reset button state
        analyzeButton.disabled = false;
        analyzeButton.innerHTML = 'Analyze Route';
    }

    function displayResults(results) {
        analysisResults.classList.remove('hidden');
        resultsContainer.innerHTML = '';

        results.forEach(result => {
            const severityClass = getSeverityClass(result.severity);
            const resultElement = document.createElement('div');
            resultElement.className = 'result-card';
            resultElement.innerHTML = `
                <div class="result-header">
                    <div class="flex items-center">
                        <i data-lucide="alert-triangle" class="w-5 h-5 ${
                            result.severity === 'high' ? 'text-red-500' :
                            result.severity === 'medium' ? 'text-yellow-500' : 'text-green-500'
                        }"></i>
                        <span class="ml-3 text-sm font-medium text-gray-900">${result.description}</span>
                    </div>
                    <span class="severity-badge ${severityClass}">
                        ${result.severity.charAt(0).toUpperCase() + result.severity.slice(1)}
                    </span>
                </div>
                <div class="result-details">
                    <p>${result.timestamp}</p>
                    <p>${result.location}</p>
                </div>
            `;
            resultsContainer.appendChild(resultElement);
        });

        lucide.createIcons();
    }

    function getSeverityClass(severity) {
        switch (severity) {
            case 'high':
                return 'severity-high';
            case 'medium':
                return 'severity-medium';
            case 'low':
                return 'severity-low';
            default:
                return '';
        }
    }
});