import tls from "node:tls";

function readLine(socket) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString("utf8");
      if (/\r?\n/.test(buffer) && /^\d{3} /.test(buffer.split(/\r?\n/).filter(Boolean).at(-1) || "")) {
        cleanup();
        resolve(buffer);
      }
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
    };
    socket.on("data", onData);
    socket.on("error", onError);
  });
}

async function command(socket, value, expected = /^[23]/) {
  socket.write(`${value}\r\n`);
  const response = await readLine(socket);
  if (!expected.test(response)) throw new Error(response.trim());
  return response;
}

function encodeBase64(value) {
  return Buffer.from(String(value), "utf8").toString("base64");
}

function createMessage({ from, to, subject, body, attachment }) {
  const boundary = `report-${Date.now()}`;
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    body,
    "",
    `--${boundary}`,
    "Content-Type: application/pdf",
    "Content-Transfer-Encoding: base64",
    'Content-Disposition: attachment; filename="reporte-analisis-ia.pdf"',
    "",
    attachment.toString("base64").match(/.{1,76}/g).join("\r\n"),
    "",
    `--${boundary}--`,
    ".",
    "",
  ].join("\r\n");
}

export async function sendReportEmail({ to, subject, body, attachment }) {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;

  if (!host || !user || !pass || !from) {
    throw new Error("Faltan SMTP_USER o SMTP_PASS en .env.local. Para Gmail use una contraseña de aplicación.");
  }
  if (port !== 465) {
    throw new Error("El envio directo soporta SMTP seguro por puerto 465. Configure SMTP_PORT=465.");
  }

  const socket = tls.connect({ host, port });
  await readLine(socket);
  await command(socket, `EHLO ${host}`);
  await command(socket, "AUTH LOGIN");
  await command(socket, encodeBase64(user));
  await command(socket, encodeBase64(pass));
  await command(socket, `MAIL FROM:<${from}>`);
  await command(socket, `RCPT TO:<${to}>`);
  await command(socket, "DATA", /^3/);
  socket.write(createMessage({ from, to, subject, body, attachment }));
  const response = await readLine(socket);
  if (!/^2/.test(response)) throw new Error(response.trim());
  await command(socket, "QUIT").catch(() => {});
  socket.end();
}
