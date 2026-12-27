#include <stdlib.h>
#include <unistd.h>

int main(void) {
    setgid(0);
    setuid(0);
    system("tar -xzf /var/backups/medcare.tar.gz -C /tmp/medsync-restore");
    return 0;
}
