# Folder Model 3D & Animasi `.glb` (Dojo Playbook Hybrid Mode)

Letakkan file animasi 3D rigged (`.glb` atau `.gltf`) hasil ekspor dari **Blender**, **Mixamo**, **Cascadeur**, atau generator 3D AI di folder ini — atau muat langsung dari komputer melalui tombol **`GLB`** di sudut kanan atas viewport 3D.

## Rekomendasi Ekspor agar Halus & Ringan di HP
1. **Format:** Binary glTF (`.glb`) dengan animasi *baked* (`Bake Action` di Blender).
2. **Arah & Skala:** Menghadap `+Z`, satuan meter (aplikasi otomatis melakukan *auto-center* & *auto-scale* ke tinggi ~1.72 m di atas lantai `y = 0`).
3. **Ukuran Target:** Di bawah 5–8 MB per teknik agar cepat dimuat di mobile/GitHub Pages (gunakan *mesh decimation* atau kompresi tekstur bila perlu).
4. **Menghubungkan ke Teknik:** Tambahkan properti opsional `glbUrl: './models/nama-file.glb'` pada objek `ViewportSequence` teknik yang bersangkutan.

Semua file `.glb` yang dimuat langsung terhubung ke:
- **Lantai glossy reflektif & rim lighting cyan-teal** studio `@gi.nogi_ai` style.
- **Timeline Scrubber 0%–100%** untuk *scrubbing* maju-mundur per milidetik.
- **Putar/Jeda** dan pengaturan kecepatan **0.5x / 1x / 1.5x**.
- **Pemilih Clip Animasi** otomatis jika file `.glb` memiliki lebih dari 1 clip.
