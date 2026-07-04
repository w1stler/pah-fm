FROM node:24-bookworm-slim

EXPOSE 8090

WORKDIR /pah-fm/frontend-react

COPY package.json yarn.lock ./
ADD ./ ./

RUN corepack enable \
    && corepack prepare yarn@1.22.22 --activate \
    && yarn install \
    && yarn cache clean

CMD ["yarn", "run", "dev"]
