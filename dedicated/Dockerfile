FROM node:24-alpine
WORKDIR /app
COPY game/ game/
COPY legacy/update04/fleet-parts/ legacy/update04/fleet-parts/
COPY host.cjs crew.cjs input.js ./
COPY dedicated/server.cjs dedicated/client.js dedicated/
ENV BIND=0.0.0.0 PORT=8780
USER node
CMD ["node","dedicated/server.cjs"]
