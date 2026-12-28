# Enable HTTPS on SICK LiDAR Sensors: Certificates and TLS

> Enable HTTPS on supported SICK LiDAR sensors: certificate requirements, OpenSSL commands for a CA and leaf certificate, and REST endpoints for upload and removal.

Source: https://sickag.github.io/sick_lidar_developer_guide/configuration/https-and-certificates/

# HTTPS & Certificates {#https-certificates}

Compatible with: LRS4000 multiScan100 multiScan200 picoScan100

The web interface and REST API use HTTP on TCP port 80 by default. Installing
a valid certificate bundle also makes them available over HTTPS on TCP port
443. HTTPS requires TLS 1.3; clients limited to TLS 1.2 or earlier cannot
connect. The device does not redirect HTTP to HTTPS. Use an `https://` URL and
restrict access to port 80 separately if your network policy requires it.

HTTPS responses include a `Strict-Transport-Security` (HSTS) header, for
example `max-age=63072000` (two years). A browser can remember that policy for
the device's hostname and insist on HTTPS even after the certificate is
removed. HSTS does not apply to IP addresses used directly in the URL.

## The Four Endpoints {#the-four-endpoints}

<p class="table-caption" markdown>**The Four Endpoints:** endpoint, method, auth, and purpose.</p>

| Endpoint                       | Method | Auth    | Purpose                                              |
| ------------------------------ | ------ | ------- | ---------------------------------------------------- |
| `/api/httpsStatus`             | GET    | none    | Read HTTPS enabled state and error code              |
| `/api/certificateBundleInfo`   | GET    | none    | Inspect subject, issuer, validity dates, fingerprint |
| `/api/setCertificateBundle`    | POST   | Service | Upload the PEM certificate bundle + private key      |
| `/api/removeCertificateBundle` | POST   | Service | Remove the bundle (HTTPS off after the next reboot)  |

Check the REST reference for your device before using the upload or removal
endpoint. If your LRS4000 has only the two read endpoints, manage certificates
in [Sentio Direct](https://sickag.github.io/sick_lidar_developer_guide/LRS4000/graphical-user-interface/#cybersecurity).

## Certificate Requirements {#certificate-requirements}

<p class="table-caption" markdown>**Certificate Requirements:** property and requirement.</p>

| Property                   | Requirement                                                                            |
| -------------------------- | -------------------------------------------------------------------------------------- |
| Port                       | TCP `443` (fixed)                                                                      |
| Format                     | X.509 certificates and matching private key in PEM format (.pem, .crt, .cer).          |
| Device certificate key     | Use RSA, with at least 3072 bits (the example uses 4096 bits). Or use Ed25519 / Ed448. |
| Maximum chain length       | Four certificates: leaf, up to two intermediates, and root CA                          |
| `contentCertificateBundle` | At most 10,000 characters                                                              |
| `contentPrivateKey`        | At most 4,000 characters                                                               |
| Mutual TLS                 | Not supported (server-side certificate only)                                           |

If you use OpenSSL to sign certificates, use a patched version.
[CVE-2026-54872](https://nvd.nist.gov/vuln/detail/cve-2026-54872) affects
ECDSA and SM2 signing with certain elliptic curves in OpenSSL.

Three pieces of material are involved:

- Certificate bundle (`contentCertificateBundle`): upload the leaf (device)
  certificate first, followed by any intermediates in order toward the root.
  You can append the root CA certificate.
- Private key (`contentPrivateKey`): upload the key that matches the leaf
  certificate.
- CA certificates: trust the root CA on the client and make any required
  intermediates available to the client. The device sends only the leaf
  certificate in the TLS handshake, not the rest of the uploaded chain.

## Create a Self-Signed Chain (OpenSSL) {#create-a-self-signed-chain-openssl}

A two-level hierarchy (self-signed root CA → leaf) is the recommended minimum. Replace `192.168.0.1` with your device IP.

```bash
# Root CA key + certificate
openssl genrsa -out ca.key 4096
openssl req -new -x509 -key ca.key -out ca.pem -days 365 \
  -subj "/CN=My Sensor Root CA/O=My Organisation/C=DE" \
  -addext "basicConstraints=critical,CA:TRUE" \
  -addext "keyUsage=critical,keyCertSign,cRLSign"
```

```bash
# Server key + CSR
openssl genrsa -out server.key 4096
openssl req -new -key server.key -out server.csr \
  -subj "/CN=My Sensor/O=My Organisation/C=DE"
```

```bash
# Sign the leaf as a TLS server certificate for the device IP
cat > server.ext <<'EOF'
subjectAltName=IP:192.168.0.1
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
authorityKeyIdentifier=keyid,issuer
subjectKeyIdentifier=hash
EOF
openssl x509 -req -in server.csr -CA ca.pem -CAkey ca.key \
  -CAcreateserial -out leaf.pem -days 365 -extfile server.ext
```

The extensions are required by strict TLS clients. For example, Python 3.13 and later reject a leaf without `authorityKeyIdentifier` and a CA without `keyUsage`. In Windows PowerShell, write `server.ext` as ASCII, for example with `Set-Content server.ext -Encoding ascii`; OpenSSL cannot read the UTF-16 files that `>` creates in Windows PowerShell 5.1.

```bash
# Build the bundle (leaf + root CA)
cat leaf.pem ca.pem > server.pem                       # Linux / macOS
# Get-Content leaf.pem, ca.pem | Set-Content server.pem # Windows PowerShell
```

You end up with three files:

<p class="table-caption" markdown>**Create a Self-Signed Chain (OpenSSL):** file, contents, and used by.</p>

| File         | Contents                    | Used by                                    |
| ------------ | --------------------------- | ------------------------------------------ |
| `ca.pem`     | Root CA certificate         | Clients (verify the server)                |
| `server.pem` | Leaf + root CA (PEM bundle) | Device upload: `contentCertificateBundle`  |
| `server.key` | Leaf private key            | Device upload: `contentPrivateKey`         |

TLS clients check the certificate against the address in the URL. Include
each address you use in the subject alternative name: `IP:<device-ip>` for
an IP address or `DNS:<device-hostname>` for a hostname.

## Upload the Bundle {#upload-the-bundle}

`POST /api/setCertificateBundle` requires Service-level
[challenge-response](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication).
If you must use HTTP for the first upload, use an isolated, trusted network
because the request contains the private key. Send both PEM blocks as JSON
strings in `data`. Use a JSON serializer so that newlines are escaped.

```http
POST /api/setCertificateBundle
Content-Type: application/json
```

```json
{
  "header": { "user": "Service", "realm": "<from challenge>",
              "nonce": "<from challenge>", "opaque": "<from challenge>",
              "response": "<computed SHA-256 response>" },
  "data": {
    "contentCertificateBundle": "<PEM bundle - leaf + optional chain>",
    "contentPrivateKey": "<PEM private key>"
  }
}
```

A successful response includes:

```json
{ "header": { "status": 0, "message": "Ok" },
  "data": { "success": true } }
```

An accepted bundle takes effect immediately, including when you replace an
existing certificate. No reboot is needed. A rejected upload does not
replace the active certificate or change `httpsStatus`.

## Check Upload Errors {#check-upload-errors}

Check `header.status` first, then `data.success`. HTTP `200` and
`header.status` `0` do not mean the certificate was installed. If
`data.success` is `false`, read `data.errorCode.error` for the reason.
An oversized PEM string returns `header.status` `7` (Out Of Bounds) without
an `errorCode`. A request without valid Service authentication can return
`header.status` `4` (Access Denied).

<p class="table-caption" markdown>**Certificate upload errors:** values in `data.errorCode.error` and what to check.</p>

| Error                                          | What to Check                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| `INSUFFICIENT_KEY_LENGTH`                      | Check that the device supports the key type and length.                    |
| `KEY_AND_CERT_TYPE_DONT_MATCH`                 | Use the private key that matches the leaf certificate.                     |
| `CERT_PARSING_FAILED`                          | Check that the certificate bundle contains valid PEM certificates.         |
| `KEY_PARSING_FAILED`                           | Check that the private key is present and in PEM format.                   |
| `HTTPS_NUMBER_OF_CERTIFICATES_IN_BUNDLE_ERROR` | Check the number of certificates in the bundle.                            |

## Read Status and Connect {#read-status-and-connect}

```http
GET /api/httpsStatus              # enabled state + error code
GET /api/certificateBundleInfo    # subject, issuer, validity, fingerprint
```

Check `data.enabled` in `httpsStatus`. An error value of `HTTPS_SUCCESS`
does not mean HTTPS is enabled: a device without a certificate can report
`data.enabled: false` and `HTTPS_SUCCESS`. Then connect over HTTPS and verify
the certificate. For the example chain, trust the root in `ca.pem`:

```bash
curl --cacert ca.pem https://192.168.0.1/api/DeviceIdent
```

On Windows, curl using Schannel can use a root CA trusted by Windows. If a
private test CA provides no certificate revocation list and curl reports that
the revocation status is unknown, use this option only for isolated testing:

```powershell
curl.exe --ssl-no-revoke https://192.168.0.1/api/DeviceIdent
```

`--ssl-no-revoke` disables revocation checking, not certificate trust or
hostname verification. For production, keep revocation checking enabled
and use a certificate with reachable revocation information.

## Remove the Bundle {#remove-the-bundle}

```http
POST /api/removeCertificateBundle   # Service auth
```

Verify `header.status` is `0` and `data.success` is `true`.
`certificateBundleInfo` now reports
`NO_ACTIVE_CERTIFICATE_BUNDLE_AVAILABLE` in `data.errorCode.error`, but port
443 still serves the removed certificate and `httpsStatus` still reports
`enabled: true` until restart.

Restart the device to stop HTTPS, then confirm that `httpsStatus` reports
`enabled: false` over HTTP and that port 443 is closed. If you use
`POST /api/RebootDevice` with Service authentication, check for unwanted
pending parameter changes first: that method saves them where supported.

Before removing the certificate, make sure you have a trusted recovery path
over HTTP. A browser with a cached HSTS policy may refuse HTTP access by
hostname. See [Use Encrypted Communication](https://sickag.github.io/sick_lidar_developer_guide/integration-notes/cybersecurity/#use-encrypted-communication)
for network hardening guidance.

## Video Tutorial {#video-tutorial}

*How to create SSL certificates to enable HTTPS communication.*
