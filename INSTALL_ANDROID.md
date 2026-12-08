# Android: compilar para tu ordenador
El APK anterior se ha retirado de GitHub por contener una dirección particular del equipo. No hay un APK genérico publicado.

Cada usuario debe preparar Node/OTP y compilar indicando su propia IP local:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1 -ApiUrl http://IP_DEL_PC:3001
```

Sustituye `IP_DEL_PC` por la dirección de tu ordenador. Instrucciones completas y requisitos: [docs/INSTALACION_LOCAL.md](docs/INSTALACION_LOCAL.md). GitHub no ejecuta el backend; ordenador encendido y misma red.
