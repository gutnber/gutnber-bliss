## Arreglar SSL Error 525 en `gutnber.com` (apex)

El error **525 (SSL handshake failed)** ocurre porque el dominio raíz `gutnber.com` no está conectado correctamente en Lovable, por lo que no tiene certificado SSL emitido. Solo `www.gutnber.com` está activo. Esto es 100% configuración de dominio — **no hay cambios de código**.

Como el dominio primario será `www.gutnber.com`, el apex solo necesita redirigir hacia `www`.

### Pasos a ejecutar (tú, en Lovable + tu registrador)

#### 1. Conectar el apex en Lovable
- En Lovable: **Project Settings → Project → Domains → Connect Domain**.
- Escribir: `gutnber.com` (sin `www`).
- NO marcar la opción de "Cloudflare proxy" (estás en otro registrador).
- Lovable mostrará los registros DNS necesarios (un registro A y un TXT de verificación).

#### 2. Configurar DNS en tu registrador
Ir al panel DNS de tu registrador y crear/verificar estos registros:

```text
Type: A     Name: @           Value: 185.158.133.1     TTL: Auto
Type: A     Name: www         Value: 185.158.133.1     TTL: Auto   (ya debe existir)
Type: TXT   Name: _lovable    Value: <el que muestra Lovable>
```

Eliminar cualquier registro A o AAAA viejo en `@` que apunte a otra IP (causa común del 525). Si hay un registro CNAME en `@`, eliminarlo — el apex debe ser A record.

#### 3. Marcar `www.gutnber.com` como Primary
- En Lovable → Domains, abrir el menú **⋯** de `www.gutnber.com` y seleccionar **Set as Primary**.
- Esto hará que `gutnber.com` redirija automáticamente a `www.gutnber.com` una vez activo.

#### 4. Esperar verificación y emisión SSL
- Estado pasa por: **Verifying → Setting up → Active**.
- Normalmente toma 10–30 minutos, máximo 72h.
- Verificar propagación en https://dnschecker.org buscando `gutnber.com` tipo A.

#### 5. Verificación final
- Visitar `https://gutnber.com` — debe redirigir a `https://www.gutnber.com` sin error SSL.
- Visitar `http://gutnber.com` — debe forzar HTTPS y redirigir.

### Qué necesito de ti para confirmar

Antes de marcar esto como hecho, dime:
- ¿Qué registrador usas exactamente? (GoDaddy, Namecheap, Squarespace, Hostinger, etc.) — así te doy capturas/pasos específicos del panel.
- ¿Puedes mandarme los registros DNS actuales del apex `@` que aparecen en tu registrador? (un screenshot del panel DNS basta).

### Notas

- No requiere desplegar ni cambiar código.
- Si después de 2h el estado sigue en "Verifying", suele ser un registro A viejo del apex apuntando a otra IP — eliminarlo y esperar.
- El TXT `_lovable` es de verificación de propiedad; puede eliminarse después de que el dominio esté Active, pero es seguro dejarlo.
