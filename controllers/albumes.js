import { query } from "../db.js";

const getAlbumes = async (_, res) => {
  try {
    const { rows } = await query(
      `SELECT albumes.id, albumes.nombre, artistas.nombre AS nombre_artista
       FROM albumes
       JOIN artistas ON albumes.artista = artistas.id`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT albumes.id, albumes.nombre, artistas.nombre AS nombre_artista
       FROM albumes
       JOIN artistas ON albumes.artista = artistas.id
       WHERE albumes.id = $1`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Álbum no encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createAlbum = async (req, res) => {
  try {
    const { nombre, artista } = req.body;
    const { rows } = await query(
      "INSERT INTO albumes (nombre, artista) VALUES ($1, $2) RETURNING *",
      [nombre, artista]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, artista } = req.body;
    const { rows } = await query(
      "UPDATE albumes SET nombre = $1, artista = $2 WHERE id = $3 RETURNING *",
      [nombre, artista, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Álbum no encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const canciones = await query(
      "SELECT id FROM canciones WHERE album = $1",
      [id]
    );
    if (canciones.rows.length > 0) {
      return res
        .status(400)
        .json({ error: "No se puede eliminar un álbum que tiene canciones asociadas" });
    }
    const { rows } = await query(
      "DELETE FROM albumes WHERE id = $1 RETURNING *",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Álbum no encontrado" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCancionesByAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT canciones.id, canciones.nombre, canciones.duracion, canciones.reproducciones,
              albumes.nombre AS nombre_album, artistas.nombre AS nombre_artista
       FROM canciones
       JOIN albumes ON canciones.album = albumes.id
       JOIN artistas ON albumes.artista = artistas.id
       WHERE canciones.album = $1`,
      [id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const albumes = {
  getAlbumes,
  getAlbum,
  createAlbum,
  updateAlbum,
  deleteAlbum,
  getCancionesByAlbum,
};

export default albumes;