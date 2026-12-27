FROM node:20-bookworm AS build

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/*

COPY app/package.json ./
RUN npm install --omit=dev

COPY app/ ./
RUN gcc -O2 -o /medsync /app/medsync.c


FROM node:20-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssh-server util-linux binutils \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -s /bin/bash www \
    && useradd -m -s /bin/bash dra.helena \
    && usermod -p '' www \
    && usermod -p '' dra.helena

RUN mkdir -p /home/www/.ssh /home/dra.helena/.ssh /tmp/medsync-restore /var/backups \
    && chown www:www /home/www/.ssh \
    && chmod 700 /home/www/.ssh \
    && chown dra.helena:dra.helena /home/dra.helena/.ssh \
    && chmod 700 /home/dra.helena/.ssh \
    && chmod 777 /tmp/medsync-restore

RUN ssh-keygen -t ed25519 -f /home/dra.helena/.ssh/id_ed25519 -N "" -C "dra.helena@medcare.local" \
    && chown dra.helena:dra.helena /home/dra.helena/.ssh/id_ed25519 /home/dra.helena/.ssh/id_ed25519.pub \
    && chmod 600 /home/dra.helena/.ssh/id_ed25519 \
    && chmod 644 /home/dra.helena/.ssh/id_ed25519.pub

RUN ssh-keygen -A

COPY --from=build /app /app
COPY --from=build /medsync /usr/local/bin/medsync
RUN chown root:root /usr/local/bin/medsync && chmod 4755 /usr/local/bin/medsync

COPY app/sshd_config /etc/ssh/sshd_config.d/medcare.conf
COPY scripts/entrypoint-web.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

RUN echo 'MEDCARE{r3d1s_2_ssh_2_r00t_4nd_b4ckup}' > /root/flag.txt \
    && chmod 600 /root/flag.txt

EXPOSE 3000 22

ENTRYPOINT ["/entrypoint.sh"]
