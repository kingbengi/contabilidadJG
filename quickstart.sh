#!/bin/bash

# Quick Start Script para Libro Diario
# Uso: bash quickstart.sh

echo "🚀 INICIANDO SETUP DEL PROYECTO..."
echo ""

# Colores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Cambiar a directorio del proyecto
cd "$(dirname "$0")" || exit 1

echo -e "${BLUE}📍 Directorio: $(pwd)${NC}"
echo ""

# Step 1: Verificar Node.js
echo -e "${BLUE}1️⃣  Verificando Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js no está instalado${NC}"
    echo "   Descárgalo desde: https://nodejs.org"
    exit 1nbod
fi
echo -e "${GREEN}✅ Node.js $(node -v)${NC}"
echo ""

# Step 2: Instalar dependencias
echo -e "${BLUE}2️⃣  Instalando dependencias...${NC}"
if npm install --prefer-offline; then
    echo -e "${GREEN}✅ Dependencias instaladas${NC}"
else
    echo -e "${YELLOW}⚠️  Error al instalar dependencias${NC}"
    exit 1
fi
echo ""

# Step 3: Crear base de datos
echo -e "${BLUE}3️⃣  Creando base de datos...${NC}"
if npx prisma db push --skip-generate; then
    echo -e "${GREEN}✅ Base de datos creada${NC}"
else
    echo -e "${YELLOW}⚠️  Error al crear base de datos${NC}"
    exit 1
fi
echo ""

# Step 4: Información final
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✨ ¡SETUP COMPLETADO EXITOSAMENTE! ✨   ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}🚀 Próximo paso:${NC}"
echo -e "   ${YELLOW}npm run dev${NC}"
echo ""
echo -e "${BLUE}📍 La app estará en:${NC}"
echo -e "   ${YELLOW}http://localhost:3000${NC}"
echo ""
echo -e "${BLUE}📖 Lee la documentación:${NC}"
echo -e "   ${YELLOW}cat 00_LEER_PRIMERO.md${NC}"
echo ""
