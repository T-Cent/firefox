# AccusS Denied

A browser extension focusing on ad blocking and privacy. Comes directly shipped with this executable, which is a modified Firefox browser.

## Using

Access setting via the extensions panel on the top right. A dashboard is presented with various settings, primary is the ad blocking. This button sends a signal to the background script handling the ad blocking and tracking.

The HTTP Observatory is Mozilla's API to check the security of a website, because it is rate-limited, as the user if they wish to explicitly use this API. There is another background API which automatically determines the validity of the website the user is currently trying to visit.

## Advanced users

An advanced user may take a look at both the system console and the background shell by going to `about:debugging#/runtime/this-nightly/` and inspect the extension.

### Building

Navigate to the current directory, `browser/extensions/accuss-denied-v3` and run

```sh
npm install
```

to install the dependencies in the `package.json` file. The run the

```sh
npm run build
```

command to transpile all JavaScript files in the `src` folder and put them in the `dist` folder. Our extension is now ready to be used. Run

```sh
mach build
```

from the root directory and wait for it to finish compilation. Run Firefox with `mach run`.