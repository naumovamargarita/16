import Fastify from "fastify";
import cors from "@fastify/cors";

const fastify = Fastify({ logger: true });

await fastify.register(cors, {
  origin: ["http://localhost:3000", "http://localhost:5173"],
});

let devices = [
  { id: 1, name: "Laptop Acer", mac: "01:23:45:67:89:AB" },
  { id: 2, name: "Phone Samsung", mac: "AA:BB:CC:DD:EE:FF" },
  { id: 3, name: "Printer Office", mac: "10:20:30:40:50:60" },
];

function isValidMac(mac) {
  return /^([0-9A-Fa-f]{2}:){5}([0-9A-Fa-f]{2})$/.test(mac);
}

fastify.get("/devices", async (req) => {
  const { search = "" } = req.query;

  if (!search) return devices;

  return devices.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );
});

fastify.post("/devices", async (req, reply) => {
  const { name, mac } = req.body || {};

  if (!name || typeof name !== "string" || name.trim().length < 3) {
    return reply.code(400).send({
      error: "Name must be a string and at least 3 characters",
    });
  }

  if (!mac || typeof mac !== "string" || !isValidMac(mac.trim())) {
    return reply.code(400).send({
      error: "Invalid MAC format (AA:BB:CC:DD:EE:FF)",
    });
  }

  const newDevice = {
  id: devices.length + 1,
  name: name.trim(),
  mac: mac.trim().toUpperCase(),
};

  devices.push(newDevice);

  return reply.code(201).send(newDevice);
});

const start = async () => {
  try {
    await fastify.listen({ port: 5000, host: "0.0.0.0" });
    console.log("Server running on http://localhost:5000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();