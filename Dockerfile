FROM debian:stretch

# Location to mount app.
RUN mkdir /app
WORKDIR /app

# Install deps.
RUN sed -i s/deb.debian.org/archive.debian.org/g /etc/apt/sources.list
RUN sed -i s/security.debian.org/archive.debian.org/g /etc/apt/sources.list
RUN sed -i s/stretch-updates/stretch/g /etc/apt/sources.list
RUN apt-get update && apt-get install -y --no-install-recommends \
      # Git
      git \
      # Tools
      bzip2 libbz2-dev zip unzip \
      curl wget nano less \
      # Ruby deps
      ruby-full \
      software-properties-common gcc \
      libffi-dev libtool make gnupg \
    && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Install node.
RUN curl -fsSL https://deb.nodesource.com/setup_8.x | sed 's/ sleep [0-9]/ : &/g' | bash -

# Install NodeSource signing key.
RUN mkdir -p /usr/share/keyrings \
    && curl -fsSL "https://pubkeys.intevation.de/pks/lookup?op=get&search=0x9fd3b784bc1c6fc31a8a0a1c1655a0ab68576280" \
    | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg \
    && chmod 644 /usr/share/keyrings/nodesource.gpg

RUN apt-get update && apt-get install -y --no-install-recommends \
      nodejs \
    && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Install bundler.
RUN gem install bundler -v 2.3.27 && bundle config path vendor/bundle

# Install grunt globally.
#RUN npm install --global grunt
# grunt@0.4.5 is compatible with Node 8. It doesn't ship with a launcher script so we need grunt-cli. But grunt-cli
# does not use the global grunt and requires a locally installed one. Our build.sh will install grunt locally.
RUN npm install --global grunt-cli@1.2.0
