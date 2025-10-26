# SPX402 Token Mint Application

A modern web application for minting SPX402 tokens on the Solana blockchain.

## Features

- 🔗 **Wallet Integration**: Seamless Phantom wallet connection
- 🪙 **Token Minting**: Direct minting to user's wallet
- 🎨 **Modern UI**: Beautiful, responsive design
- 🔒 **Privacy**: Sensitive information is hidden from public view
- ⚡ **Real-time**: Live transaction status and updates

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Blockchain**: Solana Web3.js, SPL Token
- **Wallet**: Phantom Wallet Integration
- **Deployment**: Netlify

## Deployment

This application is designed to be deployed on Netlify with zero configuration:

1. **Connect Repository**: Link your GitHub repository to Netlify
2. **Auto Deploy**: Netlify will automatically deploy on every push
3. **Live URL**: Get a live HTTPS URL for your application

## Local Development

```bash
# Start local server
python -m http.server 8000

# Or using Node.js
npx serve .
```

## Configuration

The application uses the following token configuration:
- **Token Name**: SPX402
- **Symbol**: SPX402
- **Network**: Solana Mainnet
- **Wallet**: Phantom Wallet Required

## Security

- All sensitive addresses are hidden from public view
- HTTPS enforced on production
- Secure headers configured
- No sensitive data exposed in client-side code

## License

MIT License - see LICENSE file for details.
