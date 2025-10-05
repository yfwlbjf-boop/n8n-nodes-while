"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.While = void 0;
class While {
    constructor() {
        this.description = {
            displayName: 'While',
            name: 'while',
            icon: 'fa:sync-alt',
            group: ['transform'],
            version: 1,
            description: 'Loop through items one by one',
            defaults: {
                name: 'While',
            },
            inputs: ['main'],
            // eslint-disable-next-line n8n-nodes-base/node-class-description-outputs-wrong
            outputs: ['main', 'main'],
            outputNames: ['loop', 'done'],
            properties: [
                {
                    displayName: 'Batch Size',
                    name: 'batchSize',
                    type: 'number',
                    default: 1,
                    description: 'The number of items to return with each iteration',
                    typeOptions: {
                        minValue: 1,
                    },
                },
                {
                    displayName: 'Options',
                    name: 'options',
                    type: 'collection',
                    placeholder: 'Add option',
                    default: {},
                    options: [
                        {
                            displayName: 'Reset',
                            name: 'reset',
                            type: 'boolean',
                            default: false,
                            description: 'Whether the node will be reset and so with the current input-data newly initialized',
                        },
                        {
                            displayName: 'Array Field Name',
                            name: 'arrayField',
                            type: 'string',
                            default: '',
                            placeholder: 'items',
                            description: 'The name of the field containing the array to loop through. If set, will loop through this array instead of input items.',
                        },
                    ],
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const batchSize = this.getNodeParameter('batchSize', 0, 1);
        const options = this.getNodeParameter('options', 0, {});
        const nodeContext = this.getContext('node');
        const returnData = [];
        // Check if this is the first execution or a reset
        const isFirstRun = nodeContext.items === undefined ||
            nodeContext.currentRunIndex === undefined ||
            options.reset === true;
        if (isFirstRun) {
            // First execution - store all items
            nodeContext.currentRunIndex = 0;
            let itemsToLoop = [];
            // Check if arrayField is specified
            if (options.arrayField !== undefined && options.arrayField !== null && options.arrayField !== '') {
                let arrayData;
                // Check if arrayField is already an array (from expression like {{ $json.users }})
                if (Array.isArray(options.arrayField)) {
                    arrayData = options.arrayField;
                }
                else if (typeof options.arrayField === 'string') {
                    // It's a field name string
                    const fieldName = options.arrayField.trim();
                    if (fieldName !== '') {
                        // Get the array from the first item
                        if (items.length > 0 && items[0].json[fieldName]) {
                            arrayData = items[0].json[fieldName];
                        }
                        else {
                            throw new Error(`Field "${fieldName}" not found in input data`);
                        }
                    }
                }
                else {
                    throw new Error('Array Field must be either a field name (string) or an array expression');
                }
                // Convert array to items
                if (Array.isArray(arrayData)) {
                    itemsToLoop = arrayData.map((element, index) => ({
                        json: typeof element === 'object' && element !== null ? element : { value: element },
                        pairedItem: { item: 0 },
                    }));
                }
                else {
                    throw new Error('The provided value is not an array');
                }
            }
            else {
                // Use input items directly
                itemsToLoop = items;
            }
            nodeContext.maxRunIndex = Math.ceil(itemsToLoop.length / batchSize);
            // Deep clone items to context
            nodeContext.items = itemsToLoop.map((item) => ({
                json: { ...item.json },
                binary: item.binary,
            }));
        }
        // Calculate which items to return in this batch
        const startIndex = nodeContext.currentRunIndex * batchSize;
        const endIndex = Math.min(startIndex + batchSize, nodeContext.items.length);
        // Build the return data from stored items
        for (let i = startIndex; i < endIndex; i++) {
            const newItem = {
                json: { ...nodeContext.items[i].json },
            };
            if (nodeContext.items[i].binary !== undefined) {
                newItem.binary = nodeContext.items[i].binary;
            }
            newItem.pairedItem = { item: i };
            returnData.push(newItem);
        }
        // Increment counter for next iteration
        nodeContext.currentRunIndex++;
        nodeContext.noItemsLeft = nodeContext.currentRunIndex >= nodeContext.maxRunIndex;
        // If no data to return, stop execution
        if (returnData.length === 0) {
            return null;
        }
        // Route output based on whether more items remain
        if (nodeContext.noItemsLeft === true) {
            // All items processed - return via 'done' output (second output)
            return [[], returnData];
        }
        else {
            // More items to process - return via 'loop' output (first output)
            return [returnData, []];
        }
    }
}
exports.While = While;
