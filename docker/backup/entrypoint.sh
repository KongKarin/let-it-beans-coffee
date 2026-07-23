#!/bin/sh

# Make sure the backup directory exists
mkdir -p /backups

# Setup a cron job to run the backup every day at 3 AM
echo "0 3 * * * pg_dump -U \$PGUSER -h \$PGHOST -d \$PGDATABASE -F c -f /backups/letitbeans_\$(date +\\%Y\\%m\\%d_\\%H\\%M\\%S).dump && find /backups -type f -name '*.dump' -mtime +7 -exec rm {} \\;" > /etc/crontabs/root

# Start cron daemon in foreground
crond -f -l 8
