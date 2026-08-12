import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../store/slices/productSlice';
import { useNotification } from '../contexts/NotificationContext';
import Modal from '../components/common/Modal';
import { FolderTree, Plus, Edit2, Trash2 } from 'lucide-react';

const CategoryManagement = () => {
  const dispatch = useDispatch();
  const { addNotification } = useNotification();
  const { categories } = useSelector((state) => state.products);

  const [categoryList, setCategoryList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image_url: '',
  });

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    setCategoryList(categories);
  }, [categories]);

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image_url: cat.image_url || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingCategory) {
      setCategoryList((prev) =>
        prev.map((c) => (c.id === editingCategory.id ? { ...c, ...formData } : c))
      );
      addNotification(`Updated category "${formData.name}"`, 'success');
    } else {
      const newCat = {
        id: 'cat-' + Date.now(),
        ...formData,
        slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-'),
        is_active: true,
      };
      setCategoryList((prev) => [newCat, ...prev]);
      addNotification(`Created category "${formData.name}"`, 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete category "${name}"?`)) {
      setCategoryList((prev) => prev.filter((c) => c.id !== id));
      addNotification(`Removed category "${name}"`, 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Category Management</h1>
          <p className="text-xs text-slate-400">Organize store hierarchy and taxonomy ({categoryList.length})</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categoryList.map((cat) => (
          <div key={cat.id} className="glass-panel p-5 rounded-2xl border border-slate-800 flex gap-4 items-center">
            <img src={cat.image_url} alt="" className="w-20 h-20 rounded-xl object-cover bg-slate-900 shrink-0" />
            <div className="flex-1 space-y-1">
              <h3 className="text-base font-bold text-white">{cat.name}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{cat.description}</p>
              <span className="inline-block text-[10px] font-mono text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                slug: {cat.slug}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleOpenEditModal(cat)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(cat.id, cat.name)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Category Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Cover Image URL</label>
            <input
              type="text"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl transition-all shadow-md mt-4"
          >
            Save Category
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default CategoryManagement;
