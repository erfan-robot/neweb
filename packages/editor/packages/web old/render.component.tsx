import type { LayoutTypeDef } from "@editor";
import { render } from "solid-js/web";
import { inject, input, event, Component, CreateResource } from "../../../engine/packages/component/index.ts";
import { renderLayout } from "./ui-components/index.ts";

export class WebRenderComponent {
  renderTargetId = input("neweb.web.render.path", { data: "editor" });
  layout = input("render.layout", {
    data: {
      username: "a",
      password: "k",
    },
  });
  onSave = event("onSave");
  logger = inject("logger");

  layouts = new Map<string, LayoutTypeDef>();
  renderdLayout = new Map<string, () => void>();

  uiResource = CreateResource<LayoutTypeDef>({
    type: "neweb.editor.ui",
    name: "layoutOne",
    data: null,
  });

  onReady() {
    const component = renderLayout({
      name: "example",
      /* modal: {
        type: "modal",
        props: {
          open: true,
          size: "xl"
        }
      }, */
      components: [{
        type: "box",
        props: {
          bg: "white",
          width: "full",
          height: "full"
        },
        children: [
          {
            type: "alert",
            props: {
              title: "mega",
              message: "das solltest du nicht machen",
              type: "danger"
            }
          },
          {
            type: "grid",
            props: {
              columns: "4"
            },
            children: [
              {
                type: "textarea",
                props: {
                  autoHeight: true,
                  rows: 4,
                  cols: 2
                }
              },
              {
                type: "tabs",
                props: {
                  tabs: [
                    {
                      label: "tab 1",
                      key: "1"
                    },
                    {
                      label: "tab 2",
                      key: "2"
                    }
                  ],
                  value: ""
                }
              },
              {
                type: "box",
                children: [{
                  type: "switch",
                  props: {
                    checked: true,
                    label: "disable settings",
                    color: "success"
                  }
                }]
              },
              {
                type: "radio",
                props: {
                  checked: true,
                  label: "accept",
                  name: "what",
                }
              },
              {
                type: "radio",
                props: {
                  label: "accept 2",
                  name: "what"
                }
              },
              {
                type: "checkbox",
                props: {
                  checked: true,
                  label: "accept"
                }
              },
            ]
          },
          {
            type: "select",
            props: {
              value: "b",
              variant: "outlined",
              options: [
                {
                  label: "haus",
                  value: "a"
                },
                {
                  label: "auto",
                  value: "b"
                }
              ]
            }
          },
          {
            type: "stack",
            props: {
              direction: "column",
              align: "center",
              justify: "center",
              gap: "4",
            },
            children: [
              {
                type: "progress",
                props: {
                  color: "success",
                  value: 20
                }
              },
              {
                type: "card",
                props: {
                  shadow: "lg",
                  rounded: "full",
                },
                children: [{
                  type: "grid",
                  props: {
                    rows: "2",
                  },
                  children: [
                    {
                      type: "badge",
                      props: {
                        color: "success",
                        label: "99",
                        rounded: "full"
                      },
                      children: [
                        {
                          type: "avatar",
                          props: {
                            alt: "my image",
                            size: "sm",
                            src: "https://www.nasa.gov/wp-content/uploads/2007/10/edu_srch_astronomy_picture_of_the_day.png?resize=1536,978"
                          }
                        }
                      ]
                    },
                    {
                      type: "list",
                      props: {
                        items: ["a", "b"],
                        variant: "ul"
                      }
                    },
                    {
                      type: "text",
                      props: {
                        text: "text 1",
                      },
                    },
                    {
                      type: "text",
                      props: {
                        text: "text 2",
                      },
                    },
                    {
                      type: "text",
                      props: {
                        text: "text 3",
                      },
                    },
                  ],
                }],
              },
              {
                type: "spacer",
                props: {
                  size: "16",
                },
              },
              {
                type: "box",
                props: {
                  width: "32",
                },
                children: [
                  {
                    type: "badge",
                    props: {
                      color: "success",
                      label: "99",
                      rounded: "full"
                    },
                    children: [
                      {
                        type: "image",
                        props: {
                          alt: "my image",
                          src:
                            "https://www.nasa.gov/wp-content/uploads/2007/10/edu_srch_astronomy_picture_of_the_day.png?resize=1536,978",
                          border: "danger",
                          shadow: "xl",
                        },
                      }
                    ]
                  }
                ],
              },
              {
                type: "input",
                props: {
                  placeholder: "geben sie etwas ein",
                  value: "",
                },
              },
              {
                type: "divider",
                props: {
                  color: "yellow",
                },
              },
              {
                type: "button",
                props: { size: "sm", value: "click mich :-)" },
              },
              {
                type: "button",
                props: { size: "lg", value: "button Two" },
                children: [{
                  type: "text",
                  props: {
                    color: "danger",
                    text: "MEGA",
                  },
                }],
              },
            ],
          }],
      }],
    });
    const cleanup = render(
      () => component,
      document.getElementById(this.renderTargetId.data)!,
    );
    this.renderdLayout.set("example", cleanup);
  }

  onDestroy() {
    for (const dispose of this.renderdLayout.values()) {
      dispose();
    }
  }
}

export default Component("neweb.web.render", WebRenderComponent, {
  group: ["ui"],
  runtime: "web",
});
