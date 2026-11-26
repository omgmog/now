FROM ruby:3.4-slim
RUN apt-get update && apt-get install -y build-essential git && rm -rf /var/lib/apt/lists/*
WORKDIR /site
EXPOSE 4000
