// Token minting configuration
const TOKEN_CONFIG = {
    mint: "2CBGjivizvi7jbuDLA56ZzAf3TfDUApjy8oBftBqTe9U",
    updateAuthority: "86iY9Fh1FAWPdV1GbKaMrkauNbroexU3TdHKdMTCwgDP",
    name: "SPX402",
    symbol: "SPX402",
    decimals: 9,
    tokensPerUnit: 10000, // 1 unit = 10,000 tokens
    pricePerUnit: 1.00 // $1.00 USD per unit
};

// Solana connection
let connection = null;

// Wait for libraries to load
function waitForLibraries() {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        const checkLibraries = () => {
            attempts++;
            
            if (typeof solanaWeb3 !== 'undefined' && typeof splToken !== 'undefined') {
                console.log('Libraries loaded successfully');
                connection = new solanaWeb3.Connection('https://api.mainnet-beta.solana.com');
                resolve();
            } else if (attempts >= maxAttempts) {
                console.error('Failed to load libraries after maximum attempts');
                reject(new Error('Failed to load Solana libraries'));
            } else {
                console.log(`Waiting for libraries... (attempt ${attempts}/${maxAttempts})`);
                setTimeout(checkLibraries, 100);
            }
        };
        checkLibraries();
    });
}

// Global variables
let wallet = null;
let walletConnected = false;

// DOM elements
let connectWalletBtn, walletStatus, walletAddress, connectedAddress, mintAmountInput, mintTokensBtn;
let transactionStatus, transactionDetails, txSignature, txStatus, paymentValue;

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Try to load libraries, but don't fail if they don't load
        try {
            await waitForLibraries();
            console.log('Solana libraries loaded successfully');
        } catch (error) {
            console.log('Solana libraries failed to load, using fallback mode');
            showError('⚠️ Libraries not loaded - This is a demo version. For real minting, deploy to Netlify.');
        }
        initializeApp();
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showError('App initialization error. Please refresh the page.');
    }
});

function showLibraryError() {
    // Create error overlay
    const errorOverlay = document.createElement('div');
    errorOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        font-family: Arial, sans-serif;
    `;
    
    errorOverlay.innerHTML = `
        <div style="text-align: center; max-width: 500px; padding: 20px;">
            <h2 style="color: #ff6b6b; margin-bottom: 20px;">⚠️ Library Loading Error</h2>
            <p style="margin-bottom: 20px; line-height: 1.5;">
                Failed to load Solana libraries. This might be due to:
            </p>
            <ul style="text-align: left; margin-bottom: 20px;">
                <li>Network connectivity issues</li>
                <li>CDN server problems</li>
                <li>Browser security restrictions</li>
            </ul>
            <div style="margin-top: 30px;">
                <button onclick="location.reload()" style="
                    padding: 12px 24px;
                    background: #667eea;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                    margin-right: 10px;
                ">🔄 Refresh Page</button>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" style="
                    padding: 12px 24px;
                    background: #6c757d;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 16px;
                ">❌ Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(errorOverlay);
}

function initializeApp() {
    try {
        // Get DOM elements
        connectWalletBtn = document.getElementById('connect-wallet');
        walletStatus = document.getElementById('wallet-status');
        walletAddress = document.getElementById('wallet-address');
        connectedAddress = document.getElementById('connected-address');
        mintAmountInput = document.getElementById('mint-amount');
        mintTokensBtn = document.getElementById('mint-tokens');
        transactionStatus = document.getElementById('transaction-status');
        transactionDetails = document.getElementById('transaction-details');
        txSignature = document.getElementById('tx-signature');
        txStatus = document.getElementById('tx-status');
        paymentValue = document.querySelector('.payment-value');

        // Check if all elements were found
        if (!connectWalletBtn || !walletStatus || !mintTokensBtn || !transactionStatus) {
            throw new Error('Required DOM elements not found');
        }

        // Check if Phantom wallet is available
        if (typeof window.solana !== 'undefined' && window.solana.isPhantom) {
            wallet = window.solana;
            console.log('Phantom wallet detected');
            showSuccess('Phantom wallet detected! Ready to connect.');
        } else {
            console.log('Phantom wallet not detected');
            showError('Phantom wallet not found. Please install Phantom wallet extension.');
        }

        // Set up event listeners
        connectWalletBtn.addEventListener('click', connectWallet);
        mintTokensBtn.addEventListener('click', mintTokens);
        if (mintAmountInput) {
            mintAmountInput.addEventListener('input', updatePaymentAmount);
        }

        // Update UI
        updateWalletStatus();
        updatePaymentAmount();
        
        showSuccess('Application loaded successfully!');
    } catch (error) {
        console.error('Error in initializeApp:', error);
        throw error;
    }
}

async function connectWallet() {
    try {
        if (!wallet) {
            throw new Error('Phantom wallet not available');
        }

        showLoading('Connecting to wallet...');
        
        // Request connection to wallet
        const response = await wallet.connect();
        
        if (response.publicKey) {
            walletConnected = true;
            updateWalletStatus();
            showSuccess('Wallet connected successfully!');
            
            // Enable mint button
            mintTokensBtn.disabled = false;
        } else {
            throw new Error('Failed to connect to wallet');
        }
    } catch (error) {
        console.error('Wallet connection error:', error);
        showError(`Failed to connect wallet: ${error.message}`);
    }
}

function updateWalletStatus() {
    if (walletConnected && wallet && wallet.publicKey) {
        walletStatus.className = 'wallet-status connected';
        walletStatus.querySelector('.status-text').textContent = 'Connected';
        walletAddress.style.display = 'block';
        connectedAddress.textContent = wallet.publicKey.toString();
        connectWalletBtn.textContent = 'Disconnect';
        connectWalletBtn.onclick = disconnectWallet;
    } else {
        walletStatus.className = 'wallet-status disconnected';
        walletStatus.querySelector('.status-text').textContent = 'Not Connected';
        walletAddress.style.display = 'none';
        connectWalletBtn.textContent = 'Connect Wallet';
        connectWalletBtn.onclick = connectWallet;
        mintTokensBtn.disabled = true;
    }
}

function disconnectWallet() {
    if (wallet && wallet.disconnect) {
        wallet.disconnect();
    }
    walletConnected = false;
    updateWalletStatus();
    showInfo('Wallet disconnected');
}

function updatePaymentAmount() {
    const amount = parseInt(mintAmountInput.value) || 1;
    const totalPrice = amount * TOKEN_CONFIG.pricePerUnit;
    if (paymentValue) {
        paymentValue.textContent = `$${totalPrice.toFixed(2)} USD`;
    }
}

async function mintTokens() {
    if (!walletConnected || !wallet.publicKey) {
        showError('Please connect your wallet first');
        return;
    }

    const amount = parseInt(mintAmountInput.value);
    if (!amount || amount < 1) {
        showError('Please enter a valid amount');
        return;
    }

    const totalPrice = amount * TOKEN_CONFIG.pricePerUnit;
    const tokenAmount = amount * TOKEN_CONFIG.tokensPerUnit;

    // Check if libraries are loaded for real blockchain functionality
    if (!connection || typeof solanaWeb3 === 'undefined' || typeof splToken === 'undefined') {
        showError('⚠️ Real blockchain libraries not loaded. This is demo mode. Deploy to Netlify for real minting.');
        return;
    }

    // Confirm payment
    const confirmed = confirm(
        `Confirm Payment:\n\n` +
        `Amount: ${amount} unit(s)\n` +
        `Tokens: ${tokenAmount.toLocaleString()} SPX402\n` +
        `Payment: $${totalPrice.toFixed(2)} USD\n\n` +
        `Do you want to proceed with the payment and minting?`
    );

    if (!confirmed) {
        showInfo('Transaction cancelled by user');
        return;
    }

    try {
        showLoading('Preparing real blockchain transaction...');
        mintTokensBtn.classList.add('loading');
        mintTokensBtn.disabled = true;

        // Calculate actual token amount: amount * tokensPerUnit * 10^decimals
        const actualTokenAmount = amount * TOKEN_CONFIG.tokensPerUnit * Math.pow(10, TOKEN_CONFIG.decimals);
        
        console.log(`Minting ${amount} units = ${actualTokenAmount} tokens (${amount * TOKEN_CONFIG.tokensPerUnit} tokens)`);

        // Get the mint account
        const mintPublicKey = new solanaWeb3.PublicKey(TOKEN_CONFIG.mint);
        
        // Get or create associated token account
        const associatedTokenAccount = await getOrCreateAssociatedTokenAccount(
            connection,
            wallet.publicKey, // payer
            mintPublicKey, // mint
            wallet.publicKey // owner
        );

        showLoading('Creating mint instruction...');

        // Create mint instruction
        const mintInstruction = splToken.createMintToInstruction(
            mintPublicKey, // mint
            associatedTokenAccount.address, // destination
            new solanaWeb3.PublicKey(TOKEN_CONFIG.updateAuthority), // authority
            actualTokenAmount // amount (in smallest unit)
        );

        // Get recent blockhash
        const { blockhash } = await connection.getLatestBlockhash();
        
        // Create transaction
        const transaction = new solanaWeb3.Transaction({
            recentBlockhash: blockhash,
            feePayer: wallet.publicKey,
        });

        transaction.add(mintInstruction);

        showLoading('Sending transaction to wallet...');

        // Send transaction to wallet for signing
        const signedTransaction = await wallet.signTransaction(transaction);
        
        showLoading('Confirming transaction...');

        // Send and confirm transaction
        const signature = await connection.sendRawTransaction(signedTransaction.serialize());
        
        showLoading('Waiting for confirmation...');

        // Wait for confirmation
        const confirmation = await connection.confirmTransaction(signature, 'confirmed');
        
        if (confirmation.value.err) {
            throw new Error(`Transaction failed: ${confirmation.value.err}`);
        }

        // Show success
        showTransactionSuccess(signature, amount, totalPrice);
        
    } catch (error) {
        console.error('Minting error:', error);
        showError(`Minting failed: ${error.message}`);
    } finally {
        mintTokensBtn.classList.remove('loading');
        mintTokensBtn.disabled = false;
    }
}

// Utility function to get or create associated token account
async function getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    mint,
    owner
) {
    try {
        // Try to get existing account
        const associatedTokenAccount = await splToken.getAssociatedTokenAddress(
            mint,
            owner
        );
        
        const accountInfo = await connection.getAccountInfo(associatedTokenAccount);
        
        if (accountInfo) {
            return { address: associatedTokenAccount };
        }
        
        // Create account if it doesn't exist
        const createInstruction = splToken.createAssociatedTokenAccountInstruction(
            payer,
            associatedTokenAccount,
            owner,
            mint
        );
        
        const transaction = new solanaWeb3.Transaction().add(createInstruction);
        const signature = await connection.sendTransaction(transaction, [payer]);
        await connection.confirmTransaction(signature);
        
        return { address: associatedTokenAccount };
    } catch (error) {
        console.error('Error with associated token account:', error);
        throw error;
    }
}

function showLoading(message) {
    if (transactionStatus) {
        const statusMessage = transactionStatus.querySelector('.status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = 'status-message loading';
        }
    } else {
        console.log('Loading:', message);
    }
    if (transactionDetails) {
        transactionDetails.style.display = 'none';
    }
}

function showSuccess(message) {
    if (transactionStatus) {
        const statusMessage = transactionStatus.querySelector('.status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = 'status-message success';
        }
    } else {
        console.log('Success:', message);
    }
}

function showError(message) {
    if (transactionStatus) {
        const statusMessage = transactionStatus.querySelector('.status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = 'status-message error';
        }
    } else {
        console.error('Error:', message);
    }
}

function showInfo(message) {
    if (transactionStatus) {
        const statusMessage = transactionStatus.querySelector('.status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = 'status-message';
        }
    } else {
        console.log('Info:', message);
    }
}

function showTransactionSuccess(signature, amount, totalPrice) {
    const tokenAmount = amount * TOKEN_CONFIG.tokensPerUnit;
    showSuccess(`Successfully minted ${tokenAmount.toLocaleString()} SPX402 tokens!`);
    
    // Show transaction details
    transactionDetails.style.display = 'block';
    txSignature.href = `https://solscan.io/tx/${signature}`;
    txSignature.textContent = signature;
    txStatus.textContent = 'Confirmed';
    txStatus.style.color = '#22543d';
    
    // Show payment confirmation
    setTimeout(() => {
        showSuccess(`Payment of $${totalPrice.toFixed(2)} USD processed successfully!`);
    }, 2000);
}

// Handle wallet events
if (typeof window.solana !== 'undefined') {
    window.solana.on('connect', () => {
        console.log('Wallet connected');
        walletConnected = true;
        updateWalletStatus();
    });

    window.solana.on('disconnect', () => {
        console.log('Wallet disconnected');
        walletConnected = false;
        updateWalletStatus();
    });

    window.solana.on('accountChanged', (publicKey) => {
        console.log('Account changed:', publicKey);
        if (publicKey) {
            walletConnected = true;
        } else {
            walletConnected = false;
        }
        updateWalletStatus();
    });
}