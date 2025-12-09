# Multiple Regression Visualizer

An interactive educational tool designed to help users intuitively understand Multiple Linear Regression. This application allows you to manually fit a regression model to synthetic data by adjusting feature weights and biases, providing real-time visual and numerical feedback.

## 🌟 Features

*   **Interactive Controls**: Fine-tune specific weights ($w_1, w_2$) and bias ($b$) using precision sliders.
*   **Real-time Visualization**:
    *   **Marginal Projections**: Visualize how the model fits individual features ($x_1$ and $x_2$) while holding others constant.
    *   **Predicted vs. Actual**: A diagnostic scatter plot to assess model accuracy. Points closer to the diagonal line indicate better predictions.
*   **Instant Metrics**: Live updates of **Mean Squared Error (MSE)** and **Mean Absolute Error (MAE)** to quantify model performance.
*   **Dynamic Data**: Generate new random datasets with hidden "true" parameters to test your fitting skills.
*   **Auto-Fit**: instantly snap the model parameters to the "true" underlying values to see the ideal fit.
*   **Professional UI**: A sleek, dark-mode interface built with modern design principles (Inter typography, glass-like panels).

## 🧮 How it Works

### The Math
The application simulates a dataset based on the equation:
$$ y = w_1 \cdot x_1 + w_2 \cdot x_2 + b + \epsilon $$

*   $y$: The target variable.
*   $x_1, x_2$: The input features.
*   $w_1, w_2$: The weights (coeffs) for each feature.
*   $b$: The bias (intercept).
*   $\epsilon$: Random noise added to the data.

### The Goal
Your goal as the user is to adjust the **estimated** weights ($\hat{w}_1, \hat{w}_2$) and bias ($\hat{b}$) so that your estimated $\hat{y}$ matches the actual $y$ as closely as possible.

### Visual Guide
1.  **x₁ Projection**: This chart plots $x_1$ vs $y$. The blue line represents your model's prediction for $x_1$ (assuming $x_2$ is at its average value).
2.  **x₂ Projection**: Similar to above, but for the second feature $x_2$.
3.  **Predicted vs Actual**: The X-axis is the *actual* $y$ value from the data. The Y-axis is what your model *predicted*.
    *   **Perfect Fit**: All points lie exactly on the dotted diagonal line.
    *   **Underfitting/Overfitting**: Points scatter widely from the line.

## 🛠️ Tech Stack

*   **Framework**: React (Vite)
*   **Styling**: Vanilla CSS (Custom design system with CSS Variables)
*   **Charts**: Recharts
*   **Icons**: Lucide React

## 🚀 Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

3.  Open [http://localhost:5173](http://localhost:5173) in your browser.
