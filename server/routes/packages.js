import express from 'express';
import { pool } from '../database.js';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, requireSelf } from '../middleware/requireAuth.js';

const router = express.Router();

// Get all packages for a worker
router.get('/worker/:workerId', async (req, res) => {
  const { workerId } = req.params;
  try {
    const [packages] = await pool.query(
      'SELECT * FROM service_packages WHERE worker_id = ? ORDER BY price ASC',
      [workerId]
    );
    
    // Ensure features are returned as a string (frontend expects string or null)
    const formattedPackages = packages.map(pkg => ({
      ...pkg,
      features: pkg.features || ""
    }));

    res.json({ success: true, packages: formattedPackages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// Create a new package (WITH AUTH)
router.post('/', requireAuth, requireSelf('worker_id'), async (req, res) => {
  const { worker_id, name, description, price, features, accepts_custom_offers } = req.body;
  
  try {
    // Generate a UUID for the id column
    const packageId = uuidv4();

    const [result] = await pool.query(
      `INSERT INTO service_packages 
       (id, worker_id, name, description, price, features, accepts_custom_offers) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        packageId, 
        worker_id, 
        name, 
        description, 
        price, 
        features || null, 
        accepts_custom_offers ? 1 : 0
      ]
    );
    
    res.json({ success: true, packageId: packageId });
  } catch (error) {
    console.error('❌ Create package error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a package (WITH AUTH)
router.put('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { name, description, price, features, accepts_custom_offers } = req.body;
  
  try {
    // First verify the package belongs to the worker
    const [packages] = await pool.query(
      'SELECT worker_id FROM service_packages WHERE id = ?',
      [id]
    );

    if (packages.length === 0) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }

    // Ensure the authenticated user is the owner
    if (req.auth.user.id !== packages[0].worker_id) {
      return res.status(403).json({ success: false, error: 'Not authorized to edit this package' });
    }

    await pool.query(
      `UPDATE service_packages 
       SET name = ?, description = ?, price = ?, features = ?, accepts_custom_offers = ?
       WHERE id = ?`,
      [name, description, price, features, accepts_custom_offers ? 1 : 0, id]
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Update package error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a package (WITH AUTH)
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  
  try {
    // Verify ownership
    const [packages] = await pool.query(
      'SELECT worker_id FROM service_packages WHERE id = ?',
      [id]
    );

    if (packages.length === 0) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }

    if (req.auth.user.id !== packages[0].worker_id) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this package' });
    }

    await pool.query('DELETE FROM service_packages WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Delete package error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;