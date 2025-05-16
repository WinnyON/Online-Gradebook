// eslint-disable-next-line no-unused-vars
export default function handleError(err, req, res, next) {
  console.log(`Error: ${err.message}`);
  res.status(400).json({ error: err.message });
}
