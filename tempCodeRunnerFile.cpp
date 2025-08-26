#include <iostream>
#include <unordered_set>
#include <string>
using namespace std;

struct Node {
    string val;
    Node* left;
    Node* right;
    Node(string v) : val(v), left(nullptr), right(nullptr) {}
};

int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}

Node* constructTree(string expr) {
    stack<Node*> nodes;
    stack<char> ops;

    for (int i = 0; i < expr.size(); i++) {
        if (expr[i] == ' ') continue;

        if (isalnum(expr[i])) {
            nodes.push(new Node(string(1, expr[i])));
        } 
        else if (expr[i] == '(') {
            ops.push(expr[i]);
        } 
        else if (expr[i] == ')') {
            while (!ops.empty() && ops.top() != '(') {
                Node* right = nodes.top(); nodes.pop();
                Node* left = nodes.top(); nodes.pop();
                char op = ops.top(); ops.pop();

                Node* newNode = new Node(string(1, op));
                newNode->left = left;
                newNode->right = right;
                nodes.push(newNode);
            }
            ops.pop();
        } 
        else {
            while (!ops.empty() && precedence(ops.top()) >= precedence(expr[i])) {
                Node* right = nodes.top(); nodes.pop();
                Node* left = nodes.top(); nodes.pop();
                char op = ops.top(); ops.pop();

                Node* newNode = new Node(string(1, op));
                newNode->left = left;
                newNode->right = right;
                nodes.push(newNode);
            }
            ops.push(expr[i]);
        }
    }

    while (!ops.empty()) {
        Node* right = nodes.top(); nodes.pop();
        Node* left = nodes.top(); nodes.pop();
        char op = ops.top(); ops.pop();

        Node* newNode = new Node(string(1, op));
        newNode->left = left;
        newNode->right = right;
        nodes.push(newNode);
    }

    return nodes.top();
}

// Helper to print spaces
void printSpaces(int count) {
    for (int i = 0; i < count; i++) cout << " ";
}

// Pretty-print tree with slashes
void printTree(Node* root) {
    if (!root) return;

    vector<vector<string>> lines;
    vector<Node*> level{root};
    int maxWidth = 0;

    while (!level.empty()) {
        vector<Node*> next;
        vector<string> line;

        for (auto node : level) {
            if (node) {
                line.push_back(node->val);
                next.push_back(node->left);
                next.push_back(node->right);
            } else {
                line.push_back(" ");
                next.push_back(nullptr);
                next.push_back(nullptr);
            }
        }
        bool allNull = true;
        for (auto n : next) if (n != nullptr) allNull = false;
        lines.push_back(line);
        if (allNull) break;
        level = next;
    }

    int perpiece = lines.back().size() * 2;
    for (int i = 0; i < lines.size(); i++) {
        auto line = lines[i];
        int hpw = perpiece / 2 - 1;

        if (i > 0) {
            for (int j = 0; j < line.size(); j++) {
                if (j % 2 == 1) {
                    if (line[j-1] != " ") 
                        printSpaces(hpw) , cout << "\\" , printSpaces(hpw+1);
                    else 
                        printSpaces(hpw+1), cout << " " , printSpaces(hpw);
                } else {
                    if (line[j] != " ") 
                        printSpaces(hpw+1), cout << "/" , printSpaces(hpw);
                    else 
                        printSpaces(hpw+1), cout << " " , printSpaces(hpw);
                }
            }
            cout << "\n";
        }

        for (int j = 0; j < line.size(); j++) {
            printSpaces(hpw+1);
            cout << line[j];
            printSpaces(hpw);
        }
        cout << "\n";

        perpiece /= 2;
    }
}

int main() {
    string expr = "a+b*c-(d/e)";
    Node* root = constructTree(expr);

    cout << "Expression Tree:\n";
    printTree(root);
}