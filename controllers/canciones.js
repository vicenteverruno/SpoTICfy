import { query } from "../db.js";

const getCanciones = async (_, res) => {
  try {
    const { rows } = await query(
      `SELECT
        canciones.id,
        canciones.nombre,
        canciones.duracion,
        canciones.reproducciones,
        artistas.nombre AS nombre_artista,
        albumes.nombre AS nombre_album
      FROM canciones
        JOIN albumes ON albumes.id = canciones.album
        JOIN artistas ON albumes.artista = artistas.id`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCancion = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT
        canciones.id,
        canciones.nombre,
        canciones.duracion,
        canciones.reproducciones,
        artistas.nombre AS nombre_artista,
        albumes.nombre AS nombre_album
      FROM canciones
        JOIN albumes ON albumes.id = canciones.album
        JOIN artistas ON albumes.artista = artistas.id
      WHERE canciones.id = $1`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Canción no encontrada" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createCancion = async (req, res) => {
  try {
    const { nombre, album, duracion } = req.body;
    const { rows } = await query(
      "INSERT INTO canciones (nombre, album, duracion, reproducciones) VALUES ($1, $2, $3, 0) RETURNING *",
      [nombre, album, duracion]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateCancion = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, album, duracion } = req.body;
    const { rows } = await query(
      "UPDATE canciones SET nombre = $1, album = $2, duracion = $3 WHERE id = $4 RETURNING *",
      [nombre, album, duracion, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Canción no encontrada" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteCancion = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      "DELETE FROM canciones WHERE id = $1 RETURNING *",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Canción no encontrada" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const reproducirCancion = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      "UPDATE canciones SET reproducciones = reproducciones + 1 WHERE id = $1 RETURNING *",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Canción no encontrada" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const canciones = {
  getCanciones,
  getCancion,
  createCancion,
  updateCancion,
  deleteCancion,
  reproducirCancion,
};

export default canciones;