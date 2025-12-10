#!/bin/bash

HEIGHT=10
WIDTH=60
CHOICE_HEIGHT=4
BACKTITLE="Sistema Capibara"
TITLE="Generación de valores de encriptación"
MENU="Seleccione una de la siguientes opciones:"

OPTIONS=(
    1 "Generar llave de encriptación (KE)"
    2 "Generar vector de inicialización (IV)"
)

CHOICE=$(dialog --clear \
    --backtitle "$BACKTITLE" \
    --title "$TITLE" \
    --menu "$MENU" \
    $HEIGHT $WIDTH $CHOICE_HEIGHT \
    "${OPTIONS[@]}" \
    2>&1 >/dev/tty)

clear
case $CHOICE in
1)  
    cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 32 | head -n 1
    ;;
2)
    cat /dev/urandom | tr -dc 'a-zA-Z' | fold -w 32 | head -n 1
    ;;
esac
