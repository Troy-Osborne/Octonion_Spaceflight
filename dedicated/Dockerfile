FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends swi-prolog-nox && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY game/ game/
COPY legacy/update04/fleet-parts/ legacy/update04/fleet-parts/
COPY host.cjs crew.cjs input.js ./
COPY dedicated/*.cjs dedicated/*.js dedicated/*.css dedicated/*.pl dedicated/
ENV BIND=0.0.0.0 PORT=8780
RUN mkdir -p /var/lib/octonion && chown node:node /var/lib/octonion
USER node
CMD ["node","dedicated/server.cjs"]
