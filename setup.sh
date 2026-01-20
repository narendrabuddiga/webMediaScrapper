#!/bin/bash

# 🚀 Universal Media Downloader - Setup & Deployment Script
# This script helps set up and deploy the application to Vercel

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    print_status "Checking prerequisites..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check git
    if ! command -v git &> /dev/null; then
        print_error "Git is not installed. Please install Git first."
        exit 1
    fi
    
    # Check Vercel CLI
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI is not installed. Installing now..."
        npm install -g vercel
    fi
    
    print_success "All prerequisites satisfied!"
}

setup_environment() {
    print_status "Setting up environment..."
    
    # Create .env files from examples if they don't exist
    if [ ! -f "backend/.env" ]; then
        print_status "Creating backend .env file from template..."
        cp backend/.env.example backend/.env
        print_warning "Please update backend/.env with your actual API keys and configurations"
    fi
    
    if [ ! -f "frontend/.env" ]; then
        print_status "Creating frontend .env file from template..."
        cp frontend/.env.example frontend/.env
        print_warning "Please update frontend/.env with your API URL"
    fi
    
    print_success "Environment files created!"
}

install_dependencies() {
    print_status "Installing dependencies..."
    
    # Backend dependencies
    print_status "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    
    # Frontend dependencies
    print_status "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    
    print_success "Dependencies installed!"
}

run_tests() {
    print_status "Running tests..."
    
    # Backend tests
    print_status "Running backend tests..."
    cd backend
    npm test
    cd ..
    
    # Frontend tests
    print_status "Running frontend tests..."
    cd frontend
    npm test
    cd ..
    
    print_success "All tests passed!"
}

deploy_backend() {
    print_status "Deploying backend to Vercel..."
    cd backend
    vercel --prod
    print_success "Backend deployed successfully!"
    
    # Get backend URL
    BACKEND_URL=$(vercel ls --scope=vercel 2>/dev/null | grep "$(basename $(pwd))" | head -1 | awk '{print $2}')
    echo "$BACKEND_URL" > ../backend-url.txt
    cd ..
    
    print_status "Backend URL: $BACKEND_URL"
}

deploy_frontend() {
    print_status "Deploying frontend to Vercel..."
    
    # Update frontend environment with backend URL
    if [ -f "backend-url.txt" ]; then
        BACKEND_URL=$(cat backend-url.txt)
        print_status "Updating frontend API URL to: $BACKEND_URL"
        # Note: You'll need to update this in Vercel dashboard
    fi
    
    cd frontend
    vercel --prod
    print_success "Frontend deployed successfully!"
    
    # Get frontend URL
    FRONTEND_URL=$(vercel ls --scope=vercel 2>/dev/null | grep "$(basename $(pwd))" | head -1 | awk '{print $2}')
    cd ..
    
    print_status "Frontend URL: $FRONTEND_URL"
}

setup_vercel_environment() {
    print_status "Setting up Vercel environment variables..."
    
    if [ -f "backend-url.txt" ] && [ -f "frontend-url.txt" ]; then
        BACKEND_URL=$(cat backend-url.txt)
        FRONTEND_URL=$(cat frontend-url.txt)
        
        print_warning "Please manually set these environment variables in Vercel dashboard:"
        echo ""
        echo "Backend Project:"
        echo "  - FRONTEND_URL=$FRONTEND_URL"
        echo "  - ALLOWED_ORIGINS=$FRONTEND_URL"
        echo ""
        echo "Frontend Project:"
        echo "  - VITE_API_URL=$BACKEND_URL"
        echo ""
        print_status "After setting these, redeploy both projects with: vercel --prod"
    fi
}

cleanup() {
    print_status "Cleaning up temporary files..."
    rm -f backend-url.txt frontend-url.txt
    print_success "Cleanup completed!"
}

show_next_steps() {
    echo ""
    print_success "🎉 Deployment completed successfully!"
    echo ""
    print_status "Next steps:"
    echo "1. Update environment variables in Vercel dashboard"
    echo "2. Test your deployed application"
    echo "3. Set up monitoring and analytics"
    echo "4. Review security configurations"
    echo ""
    print_status "Useful commands:"
    echo "  - View logs: vercel logs"
    echo "  - Redeploy: vercel --prod"
    echo "  - Run tests: npm test"
    echo ""
    print_status "Documentation:"
    echo "  - DEPLOYMENT.md for detailed setup"
    echo "  - SECURITY.md for security configuration"
    echo "  - API.md for API documentation"
}

# Main execution
main() {
    echo "🚀 Universal Media Downloader - Setup & Deployment"
    echo "=================================================="
    echo ""
    
    check_prerequisites
    setup_environment
    install_dependencies
    run_tests
    
    # Ask user what to do
    echo ""
    print_status "What would you like to do?"
    echo "1) Deploy backend only"
    echo "2) Deploy frontend only"
    echo "3) Deploy both backend and frontend"
    echo "4) Skip deployment"
    echo ""
    read -p "Please enter your choice (1-4): " choice
    
    case $choice in
        1)
            deploy_backend
            ;;
        2)
            deploy_frontend
            ;;
        3)
            deploy_backend
            sleep 2
            deploy_frontend
            ;;
        4)
            print_status "Skipping deployment..."
            ;;
        *)
            print_error "Invalid choice. Exiting..."
            exit 1
            ;;
    esac
    
    setup_vercel_environment
    show_next_steps
    cleanup
}

# Run the script
main