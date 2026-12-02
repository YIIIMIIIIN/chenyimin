// src/utils/getProjects.ts
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface Project {
    id: string;
    category: 'design' | 'artwork';
    title: string;
    subtitle?: string;
    description: string | string[];
    tag: string[];
    coverImage: string;
    heroImage?: string;
    heroVideo?: string;      // ✅ 新增
    heroPoster?: string;     // ✅ 新增
    gallery: string[];
    body: string;
    date: string;
}

export function getAllProjects(): Project[] {
    const contentDir = path.join(process.cwd(), 'src', 'content');
    const projects: Project[] = [];
    const categories = ['design', 'artwork'];

    for (const category of categories) {
        const categoryPath = path.join(contentDir, category);
        if (!fs.existsSync(categoryPath)) continue;

        const projectFolders = fs.readdirSync(categoryPath);

        for (const folder of projectFolders) {
            const mdPath = path.join(categoryPath, folder, 'index.md');
            if (!fs.existsSync(mdPath)) continue;

            const fileContent = fs.readFileSync(mdPath, 'utf-8');
            const { data, content } = matter(fileContent);

            const tags = Array.isArray(data.tag) ? data.tag : [];

            projects.push({
                id: folder,
                category: category as 'design' | 'artwork',
                title: data.title || folder,
                subtitle: data.subtitle || '', 
                description: data.description || '',
                tag: tags,
                coverImage: data.coverImage || '',
                heroImage: data.heroImage || '',
                heroVideo: data.heroVideo || '',      // ✅ 新增
                heroPoster: data.heroPoster || '',    // ✅ 新增
                gallery: data.gallery || [],
                body: content,
                date: folder.slice(0, 6),
            });
        }
    }

    projects.sort((a, b) => b.date.localeCompare(a.date));
    return projects;
}

export function getProjectsByCategory(category: string): Project[] {
    const all = getAllProjects();
    return all.filter(p => p.category === category);
}

export function getProjectById(id: string): Project | undefined {
    const all = getAllProjects();
    return all.find(p => p.id === id);
}