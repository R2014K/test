
# 23.09.2024

## src/configurator/Configurator.ts

Increase default intent to 4 spaces and fix it.

- L91: `changeOverHang(left: number, right: number, front: number, back: number){` - add default values;

- L108: 
```
changeRoofType(type: 'platdak' | 'kapschuur' | 'aanbouwOverkapping' | 'zadeldak') {
        this.house.roof.type = type;
        this.recalculate();
    }

  changeRoofMaterial(
    material:
      | "dakpanplaat zwart"
      | "dakpanplaat rood"
      | "leien dak"
      | "geglazuurde dakpannen zwart"
      | "geglazuurde dakpannen rood"
  ) {
    this.house.roof.material = material;
    this.recalculate();
  }
```
Are these values somehow needed in Configurator (pure logic of house)? (3D view != Configurator)

## src/scenes/ConfigScene.ts

Increase default intent to 4 spaces and fix it.

- L245: Why the hell lights data is there and not in the config file?

## src/parts/ConfigHouse.ts

Increase default intent to 4 spaces and fix it.
`@ts-ignore` banned. Use it only as a temporary solution.

- L26, L84: How about inherit? Make base class? 
- L84: Why roof update is in columns update? Make a function for roof update and call it from `setHouse()` function.

## src/parts/roofs/FlatRoof.ts

Intent to 4, please.
Use empty lines to separate code and make it more readable.

- L48: Why the hell do you load resources each time a class is created? Why the hell you don't use `AssetsLoader`? You can have access to `AssetsLoader` from the application instance (`loader` property)
- L48: Make non-anonymous function as callback.
- L73: Again.

Many of the values (texture and model name/path) are hardcode. Try to move those values to configuration files.

- L119: DO NOT REMOVE CHILDREN BY EMPTY ARRAY OF CHILDREN!!!! IT IS UNSAFE! Google it.

Is it possible to move parts of the roof to different classes? All parts in one class create chaos (just like this project in Babylon, where the difference is the engine)

- L337 and other functions: If your function works inside one `if`, make it inverted. Instead of `if (this.roof !== null && this.rodBalk !== null) { ...CODE }` make `if (this.roof === null || this.rodBalk === null) { return; } ...CODE`. It makes function code readable.
- L339: Use `for` cycle instead of `[1, 2, 3, 4].map((index: number) => {` construction.

## src/parts/roofs/TriangleRoof.ts

Many things are the same as in `src/parts/roofs/FlatRoof.ts`.
Again, USE `AssetsLoader` !!!!!

- L528: function contains CALLBACK HELL
- L659: same HELL

## Conclution

That code is UNSUPPORTIVE! All little fixes will take more time in the future if this continues (Hello from Babylon project!).
Commit message contains around 0 information about changes.
The main reason for configuration files is to create the ability to add/change/hide parts/elements by 3d artists and other team members. (At least I don't want to create code for each part and make requested changes by myself). 
List of what to learn:
- Class inherit
- Clean code (refactoring basics)
- Project (Look to the 3d application classes, look into 3d wall files to see, how things work).
