interface IElementTag {
  htmlTag: "script"; // keyof HTMLElementTagNameMap;
  listAttrs: [string, string][];
  position: "head" | "body";
  content: string;
}

interface IErrorMessage {
  message: string;
  argument: unknown;
}

type TDefaultTagsAccepted = "teste1" | "teste2";

type TDefaultTagsOptions = { [key in TDefaultTagsAccepted]: boolean };

interface IDefaultTags {
  [key: string]: Pick<IElementTag, "listAttrs">;
}

class LazyLoad {
  events = [
    "keydown",
    "wheel",
    "mousemove",
    "touchmove",
    "touchstart",
    "touchend",
  ];
  errors: IErrorMessage[] = [];
  tags: IElementTag[] = [];
  defaultTagsOptions: TDefaultTagsOptions = {
    teste1: false,
    teste2: false,
  };
  defaultTags: IDefaultTags = {
    teste1: {
      listAttrs: [["src", "url_example"]],
    },
    teste2: {
      listAttrs: [["src", "url_example"]],
    },
  };

  constructor(
    htmlTags: Partial<IElementTag>[] = [],
    defaultTagsOptions?: TDefaultTagsOptions
  ) {
    const newListHtmlTags = this.buildListElementsTagInStandardFormat(
      ...htmlTags
    );

    if (this.errors.length) {
      this.displayErrors();
      return;
    }

    this.tags = newListHtmlTags;
    if (defaultTagsOptions)
      this.defaultTagsOptions = {
        ...this.defaultTagsOptions,
        ...defaultTagsOptions,
      };
    this.init();
  }

  buildListElementsTagInStandardFormat(
    ...tags: Partial<IElementTag>[]
  ): IElementTag[] {
    const listTags: IElementTag[] = [];

    tags.forEach((tag) => {
      const { listAttrs, position, content } = tag;

      if (!listAttrs) {
        this.setError({
          message: "Argumento com formato inválido. Faltando chave 'listAttrs'",
          argument: tag,
        });
        return;
      }

      const newFormat: IElementTag = {
        htmlTag: "script",
        position: position ?? "body",
        content: content ?? "",
        listAttrs,
      };

      if (!this.htmlTagIsValid(newFormat)) return;

      listTags.push(newFormat);
    });

    return listTags;
  }

  init() {
    console.log("LazyLoad Loaded");

    // BIND EVENTS
    this.addTagsAfterUserInteraction =
      this.addTagsAfterUserInteraction.bind(this);

    // ADD DEFAULT TAGS
    this.addDefaultTags();

    // ADD EVENT LISTENERS
    this.addEventListeners();
  }

  addDefaultTags() {
    if (!this.defaultTagsOptions) return;

    for (let [keyOfDefaultTag, isToAdd] of Object.entries(
      this.defaultTagsOptions
    )) {
      if (!isToAdd) return;

      const defaultTag = this.getDefaultTag(
        keyOfDefaultTag as TDefaultTagsAccepted
      );
      if (!defaultTag) return;

      const elementTag = this.buildListElementsTagInStandardFormat(defaultTag);
      this.tags.push(...elementTag);
    }
  }

  getDefaultTag(defaultTag: TDefaultTagsAccepted) {
    if (!Object.keys(this.defaultTags).includes(defaultTag)) return;

    return this.defaultTags[defaultTag];
  }

  addTagsAfterUserInteraction() {
    let currentEl;

    this.tags.forEach((tag) => {
      currentEl = this.buildElement(tag);

      this.addElementInYourPositionDocument(tag.position, currentEl);
    });

    this.removeEventListeners();
    this.end();
  }

  buildElement(elementTag: IElementTag) {
    const element = document.createElement(elementTag.htmlTag);

    elementTag.listAttrs.forEach((attr) => {
      if (!attr?.length) return;
      const [key, value] = attr;
      element.setAttribute(key, value);
    });

    element.innerHTML = elementTag.content;
    return element;
  }

  addElementInYourPositionDocument(
    position: "head" | "body",
    element: HTMLElement
  ) {
    document[position].appendChild(element);
  }

  end() {
    if (!this.errors.length) return;

    this.displayErrors();
  }

  removeEventListeners() {
    this.events.forEach((event) => {
      window.removeEventListener(event, this.addTagsAfterUserInteraction);
    });
  }

  addEventListeners() {
    this.events.forEach((event) => {
      window.addEventListener(event, this.addTagsAfterUserInteraction, {
        once: true,
      });
    });
  }

  checkInterface<I>(obj: unknown, ...keys: Array<keyof I>): obj is I {
    if (
      obj &&
      typeof obj === "object" &&
      keys.filter((key) => key in obj).length === keys.length
    ) {
      return true;
    } else {
      return false;
    }
  }

  htmlTagIsValid(tag: Partial<IElementTag>): tag is IElementTag {
    const errorMessage: IErrorMessage = {
      argument: tag,
      message: "",
    };

    // check format
    if (
      !this.checkInterface<IElementTag>(
        tag,
        "listAttrs",
        "position",
        "htmlTag",
        "content"
      )
    ) {
      errorMessage.message = "Argumento com formato inválido";
    }

    const { htmlTag, position, listAttrs } = tag;

    // check values: htmlTag
    if (htmlTag !== "script") {
      errorMessage.message = "Argumento com 'htmlTag' diferente de 'script'";
    }

    // check values: position
    if (position !== "body" && position !== "head") {
      errorMessage.message =
        "Argumento com 'position' diferente de 'body' ou 'head'";
    }

    // check values: listAttrs
    if (!listAttrs || listAttrs[0].length < 2) {
      errorMessage.message = "Array listAttrs vazio ou sem [chave|valor]";
    }

    if (errorMessage.message) {
      this.errors.push(errorMessage);
      return false;
    }

    return true;
  }

  setError(error: IErrorMessage) {
    this.errors.push(error);
  }

  displayErrors() {
    console.group("Atenção: Erro ao adicionar tags");
    this.errors.forEach((error, i) => {
      console.log(`${i}: ${error.message}`);
      console.log(error.argument);
    });
    console.groupEnd();
    console.error("LAZY IS NOT VALID!");
    console.error("Em caso de dúvidas execute o comando `LazyLoad.help()`");
  }

  static help() {
    console.group(
      "%cPrecisa de ajuda? Segue abaixo a interface do objeto aceito como parâmetro",
      "padding: 5px 10px; border-radius: 5px; background-color: cornflowerblue; color: white"
    );
    console.log("Exemplo:", [
      {
        listAttrs: [["src", "https://path_src"]],
        position: "head",
      },
    ]);
    console.log(
      "%clistAttrs: é um array de array's [chave, valor]. Pode-se passar mais de um atributo. Ex: { listAttrs: [ ['src', 'url_script'], ['id', 'ex_id'] ] }",
      "padding: 5px 10px; border-radius: 5px; background-color: Sienna; color: white"
    );
    console.log(
      "%cposition: é onde o script deve ser inserido ('head' ou 'body'). Caso omitido, por default assumirá 'body'",
      "padding: 5px 10px; border-radius: 5px; background-color: Sienna; color: white"
    );
    console.groupEnd();
  }
}

class LazyLoadFacade {
  static #listScripts: Partial<IElementTag>[] = [];

  public static addScripts(...script: Partial<IElementTag>[]) {
    this.#listScripts.push(...script.flat());
  }

  public static run() {
    new LazyLoad(this.#listScripts);
  }

  public static runWithOptions(options: TDefaultTagsOptions) {
    new LazyLoad(this.#listScripts, options);
  }
}
