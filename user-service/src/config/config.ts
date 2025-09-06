import { config } from "dotenv";

const configFile = `./.env`;

config({ path: configFile });

const { MONGO_URI, PORT, JWT_SECRET, NODE_ENV, MESSAGE_BROKER_URL } =
    process.env;
console.log('MONGO_URI: ', MONGO_URI);


export default {
    MONGO_URI,
    JWT_SECRET,
    env: NODE_ENV,
    PORT, msgBrokerURL: MESSAGE_BROKER_URL
}