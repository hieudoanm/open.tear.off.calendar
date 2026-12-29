import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const androidManifestPath = resolve(
  'src-tauri/gen/android/app/src/main/AndroidManifest.xml'
);
const iosProjectPath = resolve('src-tauri/gen/apple/project.yml');
let changed = false;
let foundGeneratedProject = false;

if (existsSync(androidManifestPath)) {
  foundGeneratedProject = true;
  const xml = readFileSync(androidManifestPath, 'utf8');
  const updated = xml.replace(/<activity\b[^>]*>/g, (tag) =>
    tag.includes('android:screenOrientation')
      ? tag.replace(
          /android:screenOrientation="[^"]*"/,
          'android:screenOrientation="portrait"'
        )
      : tag.replace(
          '<activity',
          '<activity android:screenOrientation="portrait"'
        )
  );
  if (updated !== xml) {
    writeFileSync(androidManifestPath, updated);
    changed = true;
    console.log('Set Android screen orientation to portrait.');
  }
}

const ensureIosFullScreen = (path) => {
  const source = readFileSync(path, 'utf8');
  if (source.includes('UIRequiresFullScreen')) return false;
  let updated;
  if (path.endsWith('.plist')) {
    updated = source.replace(
      '</dict>',
      '\t<key>UIRequiresFullScreen</key>\n\t<true/>\n</dict>'
    );
  } else {
    updated = source.replace(
      /^(\s+)CFBundleShortVersionString:/m,
      '$1UIRequiresFullScreen: true\n$1CFBundleShortVersionString:'
    );
  }
  if (!updated || updated === source) return false;
  writeFileSync(path, updated);
  return true;
};

const removeIosLandscapeOrientations = (path) => {
  const source = readFileSync(path, 'utf8');
  const updated = source
    .split('\n')
    .filter((line) => !line.includes('UIInterfaceOrientationLandscape'))
    .join('\n');
  if (updated === source) return false;
  writeFileSync(path, updated);
  return true;
};

if (existsSync(iosProjectPath)) {
  foundGeneratedProject = true;
  const projectOriented = removeIosLandscapeOrientations(iosProjectPath);
  const projectFullScreen = ensureIosFullScreen(iosProjectPath);
  const projectChanged = projectOriented || projectFullScreen;
  if (projectChanged) {
    changed = true;
    console.log('Set iOS project to portrait full-screen.');
  }

  const appleDirectory = resolve('src-tauri/gen/apple');
  for (const entry of readdirSync(appleDirectory)) {
    if (!entry.endsWith('_iOS')) continue;
    const plistPath = join(appleDirectory, entry, 'Info.plist');
    if (!existsSync(plistPath)) continue;
    const plistOriented = removeIosLandscapeOrientations(plistPath);
    const plistFullScreen = ensureIosFullScreen(plistPath);
    const plistChanged = plistOriented || plistFullScreen;
    if (plistChanged) {
      changed = true;
      console.log(`Set ${entry} to portrait full-screen.`);
    }
  }
}

if (!changed) {
  console.log(
    foundGeneratedProject
      ? 'Generated mobile projects are already portrait.'
      : 'No generated mobile project found to orient yet.'
  );
}
