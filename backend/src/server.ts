import { server } from './app.ts';

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server up and running at port ${PORT}`);
});
