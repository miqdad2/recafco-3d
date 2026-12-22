# RECAFCO v24 on Windows Server

Keep the existing v23 folder, Git branch and IIS site unchanged. Use a separate location for testing v24. A static IIS site needs no Node, Blender or compiler to serve the finished build.

## Fastest test on the VM

1. Extract the v24 IIS ZIP into a new empty directory such as `C:\Sites\RECAFCO-v24`. It should hold `index.html`, `assets`, `licenses.txt` and `web.config`.
2. Enable IIS Static Content, Default Document and Static Content Compression. Create a dedicated site with that folder as its physical path and Read & Execute permissions for its configured read identity. Use a unique local binding such as 127.0.0.1 port 8091 if free.
3. Open [the local test URL](http://127.0.0.1:8091/) on the VM. For a realistic speed test visit from a user PC with hardware acceleration. Ask IT to configure internal DNS, HTTPS, firewall rules and access control before sharing.
4. Test both languages, the map, the truck route and a factory entrance. Retain the old site for comparison. Review rights for company assets and the terms for weather data before any public release.

## Maintain it through GitHub

Extract the source ZIP on your PC and follow [README.md](README.md). Create a new private company repository for v24 or use a separate branch of an existing project. For a new empty repository replace YOUR-ORG and run these commands from the project folder, checking the staged files before the commit.

```powershell
git init -b main
git add .
git status --short
git commit -m "RECAFCO 3D v24"
git remote add origin https://github.com/YOUR-ORG/recafco-3d-v24.git
git push -u origin main
```

Keep the lockfile and supplied assets in Git. Store credentials outside this directory. For future changes create a feature branch, run the tests, push the branch and merge reviewed changes into main.

### Optional pull-and-publish workflow

Use this if the VM can reach GitHub and npm. Install Git for Windows, Node 24 LTS and Python 3.11+ with the py launcher on the deployment machine. Run as a dedicated deployment user with read-only repository access, write access to the working directory and site, and access to the sibling rollback folder. IIS should serve only the site folder. For the first installation, use an empty site path.

```powershell
git clone --single-branch --branch main https://github.com/YOUR-ORG/recafco-3d-v24.git C:\Deploy\RECAFCO-v24
```

For a deployment, run each command separately and stop on any error. Verify a clean working tree on main and check the approved commit before installing dependencies.

```powershell
Set-Location C:\Deploy\RECAFCO-v24
git status --short --branch
git pull --ff-only origin main
git log -1 --oneline
npm ci
npm run build
py -3 publish.py --site C:\Sites\RECAFCO-v24
```

The publisher verifies copied assets, keeps older fingerprinted files for open tabs, then switches the HTML entry point. It refuses a v23 site. The previous different build published by this tool can be restored with the following command. The sibling directory `RECAFCO-v24-history` must be preserved. A ZIP-only installation has no publisher history.

```powershell
py -3 publish.py --site C:\Sites\RECAFCO-v24 --rollback
```

Resolve any issue in Git before deploying again. For configuration changes or migrations between ZIP and script installations use fresh directories, then switch the IIS physical path after testing. A private repository alone does not limit website access.
