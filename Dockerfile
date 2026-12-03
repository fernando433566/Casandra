# Casandra — panel de control. Imagen multiarquitectura (amd64 / arm64 / armv7).
FROM node:22-alpine
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY server ./server
COPY public ./public
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
# Se ejecuta como root solo para poder leer /var/run/docker.sock montado en solo lectura.
# Si no montas el socket, puedes descomentar la línea siguiente.
# USER node
CMD ["node", "server/index.mjs"]
