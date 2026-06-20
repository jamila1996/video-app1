// ============================================
// 1. GET ALL ELEMENTS
// ============================================
const promptInput = document.getElementById('prompt');
const modelSelect = document.getElementById('model');
const durationSelect = document.getElementById('duration');
const aspectRatioSelect = document.getElementById('aspectRatio');
const resolutionSelect = document.getElementById('resolution');
const generateBtn = document.getElementById('generateBtn');
const loadingIndicator = document.getElementById('loading');
const statusMessage = document.getElementById('status');
const videoContainer = document.getElementById('videoContainer');
const videoPlayer = document.getElementById('videoPlayer');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');

// ============================================
// 2. MAIN GENERATION FUNCTION
// ============================================
async function generateVideo() {
    // Get user's prompt
    const prompt = promptInput.value.trim();
    
    // Validate prompt
    if (!prompt) {
        showStatus('Please describe the video you want to create.', 'error');
        return;
    }
    
    if (prompt.length < 5) {
        showStatus('Please be more descriptive (minimum 5 characters).', 'error');
        return;
    }

    // Show loading state
    loadingIndicator.style.display = 'block';
    generateBtn.disabled = true;
    videoContainer.style.display = 'none';
    hideStatus();

    try {
        console.log('🎬 Starting video generation...');
        console.log('📝 Prompt:', prompt);

        // Get user settings
        const settings = {
            model: modelSelect.value,
            seconds: parseInt(durationSelect.value),
            aspect_ratio: aspectRatioSelect.value,
            size: resolutionSelect.value
        };

        console.log('⚙️ Settings:', settings);

        // Generate video with Puter.js
        // This will prompt user to sign in if they're not
        const videoElement = await puter.ai.txt2vid(prompt, settings);

        console.log('✅ Video generated successfully!');

        // Display the video
        videoPlayer.src = videoElement.src;
        videoContainer.style.display = 'block';
        
        // Auto-play
        await videoPlayer.play();

        showStatus('✅ Video generated successfully! Click Download to save.', 'success');

    } catch (error) {
        console.error('❌ Error:', error);
        
        // Show user-friendly error message
        let message = error.message || 'Unknown error occurred.';
        
        if (message.includes('User not authenticated')) {
            message = 'Please sign in to your Puter account to generate videos.';
        } else if (message.includes('insufficient')) {
            message = 'Not enough credits. Please add funds to your Puter account.';
        } else if (message.includes('timeout')) {
            message = 'Generation timed out. Please try again.';
        } else if (message.includes('network')) {
            message = 'Network error. Please check your internet connection.';
        }
        
        showStatus(`❌ Error: ${message}`, 'error');

    } finally {
        // Hide loading state
        loadingIndicator.style.display = 'none';
        generateBtn.disabled = false;
    }
}

// ============================================
// 3. DOWNLOAD VIDEO
// ============================================
function downloadVideo() {
    const url = videoPlayer.src;
    
    if (!url || url === '') {
        showStatus('No video to download! Generate one first.', 'error');
        return;
    }
    
    // Create download link
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `video_${timestamp}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showStatus('⬇️ Download started!', 'success');
}

// ============================================
// 4. RESET APP
// ============================================
function resetApp() {
    videoContainer.style.display = 'none';
    videoPlayer.src = '';
    hideStatus();
    promptInput.focus();
    generateBtn.disabled = false;
    loadingIndicator.style.display = 'none';
}

// ============================================
// 5. STATUS MESSAGE FUNCTIONS
// ============================================
function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `status ${type}`;
    statusMessage.style.display = 'block';
}

function hideStatus() {
    statusMessage.style.display = 'none';
    statusMessage.className = 'status';
}

// ============================================
// 6. CHECK PUTER.JS
// ============================================
async function checkPuter() {
    try {
        if (typeof puter !== 'undefined') {
            console.log('✅ Puter.js loaded successfully!');
            showStatus('✅ Ready! Describe your video and click Generate.', 'success');
            
            // Check if user is logged in
            try {
                const user = await puter.auth.getUser();
                console.log('👤 Logged in as:', user.username);
            } catch (e) {
                console.log('ℹ️ User not logged in. Will prompt on generation.');
            }
        } else {
            showStatus('⚠️ Puter.js failed to load. Please refresh the page.', 'error');
        }
    } catch (error) {
        console.error('⚠️ Puter.js check failed:', error);
        showStatus('⚠️ Error loading Puter.js. Please refresh and try again.', 'error');
    }
}

// ============================================
// 7. EVENT LISTENERS
// ============================================
generateBtn.addEventListener('click', generateVideo);
downloadBtn.addEventListener('click', downloadVideo);
resetBtn.addEventListener('click', resetApp);

// Keyboard shortcut: Ctrl+Enter to generate
promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        generateVideo();
    }
});

// Keyboard shortcut: Escape to reset
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        resetApp();
    }
});

// ============================================
// 8. INITIALIZE ON LOAD
// ============================================
console.log('🎬 Video Generator App loaded!');
console.log('💡 Type a prompt and click Generate.');
console.log('⌨️  Ctrl+Enter to generate, Escape to reset');

// Check Puter.js status
checkPuter();

// Check again after 5 seconds if it failed
setTimeout(() => {
    if (typeof puter === 'undefined') {
        checkPuter();
    }
}, 5000);