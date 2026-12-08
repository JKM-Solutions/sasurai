# fonts/

NotoSansCJK no entra en el repo (~19 MB). Para usarlo:

    cp /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc sasurai.ttc

En Debian/Ubuntu/Raspberry OS viene con `apt install fonts-noto-cjk`. La vasalla también la
baja `./fetch-deps.sh` si falta.

`fonts.conf` apunta a `sasurai.ttc` con `<dir prefix="cwd">.</dir>` así el launcher la encuentra
desde `FONTCONFIG_FILE`.
