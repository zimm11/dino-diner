FROM node:22-alpine
WORKDIR /app
RUN mkdir /data && chown node:node /data
COPY package.json server.js server.test.js ./
COPY public ./public
USER node
ENV DINER_DB=/data/diner.sqlite
EXPOSE 3000
CMD ["node", "server.js"]
