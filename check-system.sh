#!/bin/bash

# Script de diagnóstico y corrección
# Detecta problemas y los soluciona

echo "🔍 Diagnosticando el sistema..."
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Función para imprimir con color
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

# Verificar Node.js
echo -e "${BLUE}Verificando Node.js...${NC}"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    print_status 0 "Node.js instalado: $NODE_VERSION"
else
    print_status 1 "Node.js NO está instalado"
    echo ""
    echo -e "${YELLOW}Para instalar Node.js:${NC}"
    echo ""
    echo "1️⃣  Opción A - Descargar desde nodejs.org:"
    echo "   https://nodejs.org (versión LTS)"
    echo ""
    echo "2️⃣  Opción B - Si tienes Homebrew:"
    echo "   /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo "   brew install node"
    echo ""
    exit 1
fi

# Verificar npm
echo ""
echo -e "${BLUE}Verificando npm...${NC}"
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    print_status 0 "npm instalado: $NPM_VERSION"
else
    print_status 1 "npm NO está instalado"
    exit 1
fi

# Verificar git (opcional)
echo ""
echo -e "${BLUE}Verificando git...${NC}"
if command -v git &> /dev/null; then
    GIT_VERSION=$(git --version)
    print_status 0 "$GIT_VERSION"
else
    echo -e "${YELLOW}⚠️  git NO está instalado (opcional)${NC}"
fi

echo ""
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "${GREEN}✨ Sistema verificado correctamente ✨${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo ""
echo "Próximos pasos:"
echo "1. npm install"
echo "2. npx prisma db push"
echo "3. npm run dev"
echo ""
k9