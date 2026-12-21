import React from 'react';
import { Edit2, Trash2, Image as ImageIcon } from 'lucide-react';

import { Blog } from './types';

interface BlogsManagerProps {
  blogs: Blog[];
  openEditBlog: (blog: Blog) => void;
  deleteEntity: (type: string, id: string) => void;
}

export const BlogsManager: React.FC<BlogsManagerProps> = ({
  blogs,
  openEditBlog,
  deleteEntity
}) => {
  const getImageUrl = (imagePath?: string) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    if (imagePath.startsWith('/')) {
      return imagePath;
    }
    if (imagePath.startsWith('api/uploads/')) {
      return `/${imagePath}`;
    }
    return `/uploads/${imagePath}`;
  };

  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
        <h2 className="text-lg font-bold text-blue-950">SEO Friendly Blog Posts</h2>
        <p className="text-xs text-gray-500 mt-1">Write and edit articles for easy indexing and discoverability</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Blog Post</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Author</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {blogs.map((b) => (
              <tr key={b.id} className="group hover:bg-gray-50/30 transition-colors">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-150 flex items-center justify-center shrink-0">
                      {b.image ? (
                        <img src={getImageUrl(b.image)} className="w-full h-full object-cover" alt={b.title} />
                      ) : (
                        <ImageIcon size={24} className="text-gray-300" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-blue-950 group-hover:text-orange-600 transition-colors">{b.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-1 mt-1 max-w-[400px]">{b.excerpt}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6 text-sm text-gray-600 font-semibold">{b.author}</td>
                <td className="px-8 py-6 text-sm text-gray-400 font-medium">
                  {new Date(b.createdAt || '').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => openEditBlog(b)} 
                      className="p-2 hover:bg-orange-50 text-orange-400 rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteEntity('blog', b.id)} 
                      className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {blogs.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-20 text-sm text-gray-400">
                  No blog posts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
