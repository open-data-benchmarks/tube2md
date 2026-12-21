FROM node:20-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY package.json LICENSE SECURITY.md gemini-extension.json glama.json ./
COPY bin ./bin
COPY src ./src
COPY skills ./skills
USER app
ENTRYPOINT ["node", "/app/bin/cli.js"]
CMD ["mcp"]
